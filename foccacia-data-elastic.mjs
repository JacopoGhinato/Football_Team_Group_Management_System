import errors from './errors/appErrors.js'
//foccacia-data-elastic:
const baseURL = "http://localhost:9200/"

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

async function createGroup(userID, groupName, groupDesc) 
{
    let id;
    const lastGroupResponse = await fetch(baseURL + 'groups/_search', {
        method: "POST", // `_search` requires POST when providing a body
        body: JSON.stringify({
            size: 1,
            sort: [
                {
                    id: { // Sort by the `id` field (if mapped correctly)
                        order: "desc"
                    }
                }
            ]
        }),
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
    });

    if (!lastGroupResponse.ok) {
        Promise.reject(errors.GENERAL_ERROR())
    }

    const jsonGroup = await lastGroupResponse.json();
    const lastHit = jsonGroup.hits.hits[0];

    id = lastHit ? parseInt(lastHit._source.id, 10) + 1 : 1;

    const body = {
        userId: userID,
        id: id,
        description : groupDesc,
        name : groupName, 
        teams: []
    }
    const response = await fetch(baseURL + 'groups/_doc/' + id + '?refresh=wait_for', {
        method: "PUT",
        body: JSON.stringify(body),
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
    });
    const result_1 = await response.json();
    return { id: result_1._id, ...body };
}

async function addUser(name, token, password) {
    let userId = await getNextUserId();
    userId++;
    const body = { id: userId, name, token, password };
    
    // Add user with the new ID
    fetch(baseURL + 'users/_doc/' + userId + '?refresh=wait_for', {
        method: "PUT",
        body: JSON.stringify(body),
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
    })
    .catch(e => {
        console.log(e)
    })
    
    
}

function getNextUserId() {
    return fetch(baseURL + 'users/_search', {
        method: "POST",
        body: JSON.stringify({
            size: 1,
            sort: [
                {
                    id: { order: "desc" } // Sort by descending order of id
                }
            ]
        }),
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
    })
    .then(counterResponse => {
        if (!counterResponse.ok) {
            return counterResponse.json().then(errData => {
                // Parse and log error response from the server
                console.error("API Error Response:", JSON.stringify(errData, null, 2));
                throw new Error(`API Error: ${errData.error || "Unknown error"}`);
            });
        }
        return counterResponse.json();
    })
    .then(counterData => {
        // Ensure the expected structure exists before accessing it
        if (!counterData.hits || !counterData.hits.hits || counterData.hits.hits.length === 0) {
            throw new Error("No hits found in the API response.");
        }
        console.log(counterData.hits.hits[0]._source.id);
        return counterData.hits.hits[0]._source.id;
    })
    .catch(error => {
        console.error("Error fetching the next user ID:", error);
        throw error; // Re-throw the error for caller handling
    });
}

async function getUserByToken(token) {
    const response = await fetch(baseURL + `users/_search?q=token:"${token}"` + '?refresh=wait_for', {
        headers: { "Accept": "application/json" }
    });
    const body = await response.json();
    if (body.hits.total.value > 0) {
        const user = body.hits.hits[0]._source;
        return { id: body.hits.hits[0]._id, ...user };
    }else{Promise.reject(errors.NOT_FOUND(token))}
    
}

async function getUserByName(userName) {
    const response = await fetch(baseURL + `users/_search?q=name:"${userName}"` + '?refresh=wait_for', {
        headers: { "Accept": "application/json" }
    });
    const body = await response.json();
    if (body.hits.total.value > 0) {
        const user = body.hits.hits[0]._source;
        return { id: body.hits.hits[0]._id, ...user };
    }else{Promise.reject(errors.NOT_FOUND(token))}
    
}

function getAllGroups(userId)  //getALLgroupsByUSERID
{
    return fetch(baseURL+`groups/_search?q=userId:"${userId}"`+ '?refresh=wait_for',{
        headers : {"Accept" : "application/json"}
    })
    .then(response => response.json())
    .then(body => body.hits.hits.map(t=> t._source))
}

async function editGroup(userID, groupId, groupDesc, newName)
{
    
    const response = await fetch(baseURL + `groups/_doc/${groupId}`, {
        headers: { "Accept": "application/json" }
    });
    const group = await response.json();
    if (group._source.userId != userID) {
        Promise.reject(errors.FORBIDDEN())
    }
    // Update the group's data
    const updatedGroup = {
        userId : group._source.userId,
        id : group._source.id,
        description: groupDesc,
        name: newName,
        teams: group._source.teams
    };
    const response_1 = await fetch(baseURL + `groups/_doc/${groupId}`, {
        method: "PUT",
        body: JSON.stringify(updatedGroup),
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
    });
    const result_1 = await response_1.json();
    return result_1._source;
}

async function getAGroup(userID, groupId) {
    
    try{
        const response = await fetch(baseURL + `groups/_doc/${groupId}`, {
            headers: { "Accept": "application/json" }
        });

        const body = await response.json();
        
        if (!body._source) Promise.reject(errors.NOT_FOUND(groupId))
        return body._source;
    }catch(e){
        Promise.reject(errors.NOT_FOUND(groupId))
    }
    
}

async function deleteGroup(userID, groupID) 
{
    const response = await fetch(baseURL + `groups/_doc/${groupID}`, {
        headers: { "Accept": "application/json" }
    });
    const group = await response.json();
    if (group._source.userId != userID) {
        Promise.reject(errors.FORBIDDEN())
    }
    await fetch(baseURL + `groups/_doc/${groupID}` + '?refresh=wait_for',
        {
            method: "DELETE",
            headers: {
                "Accept": "application/json"
            }
        });
    return { success: true, message: "Group successfully deleted" };
}

async function addTeams(userID, groupId, teamId, teamName, leagueName, leagueId, season, venue) {
    // Check if the group exists and fetch its data
    const response = await fetch(baseURL + `groups/_doc/${groupId}`, {
        headers: { "Accept": "application/json" }
    });
    const group = await response.json();
    

    if (group._source.userId != userID) {
        Promise.reject(errors.FORBIDDEN())
    }
    // Ensure teams array exists in the group data
    if (!Array.isArray(group._source.teams)) {
        group._source.teams = [];
    }//not necessary here
   
    // Add the new team to the teams array
    group._source.teams.push({
        teamId,
        name: teamName,
        league: leagueName,
        leagueId:leagueId,
        season,
        stadium: venue
    });
    
    const response_1 = await fetch(baseURL + `groups/_doc/${groupId}`+'?refresh=wait_for', {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        body: JSON.stringify(group._source)
    });
    
    const updatedGroup = await response_1.json();
    return updatedGroup._source;
    }

async function deleteTeam(userID, groupId, teamId, leagueId, season) {
    const response = await fetch(baseURL + `groups/_doc/${groupId}`, {
        headers: { "Accept": "application/json" }
    });
    

    const group = await response.json();

    
    if (group._source.userId != userID) {
        Promise.reject(errors.FORBIDDEN())
    }
    
    let body = group._source
    const index = body.teams.findIndex(t => t.teamId == teamId && t.season == season && t.leagueId == leagueId);
    
        if(index > -1){
            body.teams.splice(index, 1)
        }
    const response_1 = await fetch(baseURL + `groups/_doc/${groupId}`, {
        method: "PUT",
        body: JSON.stringify(body),
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
    });
    const updatedGroup = await response_1.json();
    return updatedGroup._source;
}

export const data =
{
    createGroup,
    addUser,
    getUserByToken,
    getUserByName,
    getAllGroups,
    editGroup,
    getAGroup,
    deleteGroup,
    addTeams,
    deleteTeam
}

export default data