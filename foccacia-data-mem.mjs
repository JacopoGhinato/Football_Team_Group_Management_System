import errors from "./errors/appErrors.js"

let nextId = 2
const groups = [
    {id : 1, userId:1, name : "A Group", description : "this describes what type of teams I like", teams : [{teamId: 211, stadium: "Estádio da Luz", name: "Benfica",league: "Primeira Liga",leagueId:94, season: 2020}]}
]

let nextUserId = 2
const users = [
    {id: 1, name: "Johny", token : "3fa85f64-5717-4562-b3fc-2c963f66afa6", password: "1234"}
]

function createGroup(userID, groupName, groupDesc){

    const newGroup = {
        id: nextId,
        userId : userID,
        name: groupName,
        description: groupDesc
    }
    nextId++
    groups.push(newGroup)

    
    return Promise.resolve()
 
}

function addUser(name, token, password){

        try{
            const newUser = {
                id: nextUserId,
                name : name,
                token : token,
                password: password
            }
            users.push(newUser)
            nextUserId++
            return Promise.resolve(newUser)
        }catch(error){
            console.log(error)
            return Promise.reject(error)
        }

}

function getUserByToken(token){

        if(users.find(u => u.token == token)){
            return Promise.resolve(users.find(u => u.token == token))
        }
        return Promise.reject(errors.FORBIDDEN())

}

function getUserByName(userName){

    if(users.find(u => u.name == userName)){
        return Promise.resolve(users.find(u => u.name == userName))
    }
    return Promise.reject(errors.FORBIDDEN())

}

function getAllGroups(userId){
    //I like that this function doesn't need more verifications, if user doesn't have any groups, no groups will be returned
    return Promise.resolve(groups.filter(g => g.userId == userId))
}

function editGroup(userID, groupId, groupDesc, newName ){


        if(!groups.find(g => g.id == groupId)){
            return Promise.reject(errors.NOT_FOUND(groupId));
        }


        let groupToChange = groups.find(g =>g.userId == userID && g.id == groupId);

        if (groupToChange) {
            
            groupToChange.name = newName;
            groupToChange.description = groupDesc;
            return Promise.resolve(groupToChange)
        } else {
            return Promise.reject(errors.FORBIDDEN())
        }

}

function getAGroup(userID, groupId){

        if(groups.find(g => g.userId == userID && g.id == groupId)){
            return Promise.resolve(groups.find(g => g.userId == userID && g.id == groupId))
        }else{
            return Promise.reject(errors.NOT_FOUND(groupId))
        }

}

function deleteGroup(userID, groupId){
    

        if(!groups.find(g => g.id == groupId)){
            return Promise.reject(errors.NOT_FOUND(groupId));
        }

        if(groups.find(g => g.userId == userID && g.id == groupId)){
            const index = groups.indexOf(groups.find(g => g.userId == userID && g.id == groupId))
            if(index > -1) {
                groups.splice(index, 1)
            }
            return Promise.resolve()
        }else{
            return Promise.reject(errors.FORBIDDEN())
        }


}

function addTeams(userID, groupId, teamId, teamName, leagueName, leagueId, season, venue){
    
  
        if(!groups.find(g => g.id == groupId)){
            return Promise.reject(errors.NOT_FOUND(groupId));
        }

        let groupToChange = groups.find(g => g.userId == userID && g.id == groupId)

        if(groupToChange){
            if (!Array.isArray(groupToChange.teams)) {//this makes sure teams is an array
                groupToChange.teams = [];
            }
            groupToChange.teams.push({
                teamId : teamId,
                stadium : venue,
                name: teamName,
                league : leagueName,
                leagueId: leagueId,
                season : season
            })
            return Promise.resolve(groupToChange)
        }else{
            return Promise.reject(errors.FORBIDDEN());
        }
        
}

function deleteTeam(userID, groupId, teamId, leagueId, season){
    

        if(!groups.find(g => g.id == groupId)){
            return Promise.reject(errors.NOT_FOUND(groupId));
        }

        let groupToChange = groups.find(g => g.userId == userID && g.id == groupId)

        if(groupToChange){
            if(groupToChange.teams){
                const teamsToChange = groupToChange.teams.find(t => t.teamId == teamId && t.season == season && t.leagueId == leagueId)
                const index = groupToChange.teams.indexOf(teamsToChange)
                if(index > -1){
                    groupToChange.teams.splice(index, 1)
                }
            }else{
                return Promise.reject(errors.NOT_FOUND(teamId))
            }
            return Promise.resolve(groupToChange)
        }else{
            return Promise.reject(errors.FORBIDDEN());
        }

        
}


export const data_mem = {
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

export default data_mem