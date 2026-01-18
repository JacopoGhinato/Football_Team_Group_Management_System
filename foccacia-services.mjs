//import data_mem from './foccacia-data-mem.mjs'
import fapi_data from './fapi-teams-data.mjs'
import errors from './errors/appErrors.js'

//this is the middle block, implements the logic
export function servicesFunctions(data_mem){ 
    function getClubByName(clubName, limit = 10){
        //this function will use promises
        
        return fapi_data.getClubByName(clubName)
            .then(info => { 
                if (Array.isArray(info) && info.length > 0) {
                    // Limit the results if it's an array
                    return info.slice(0, limit); // Slicing to get the first `limit` items
                }
                return info;
            })
        
    }

    function getLeagueByTeam(teamId, limit = 10) {
        //this funcion will use promises
        return fapi_data.getLeaguesByTeam(teamId)
            .then(data => {
                const leagues = [];

                data.forEach(item => {
                    
                    const leagueName = {
                        name: item.league.name,
                        seasons: item.seasons,
                        id: item.league.id
                    }
                    leagues.push(leagueName);
                });

                return leagues
            })
            .catch(error => {
                console.error("Error fetching leagues:", error);
                throw error;
            });
    }


    function createGroup(userToken, groupName, groupDesc){
        
            if(!groupName || !groupDesc){
                //if you don't pass a name and a description for your group, you are not creating a good request
                return Promise.reject(errors.BAD_REQUEST())
            }
            if(!userToken){
                //no user token, no auth
                return Promise.reject(errors.NOT_AUTHORIZED())
            }
            return data_mem.getUserByToken(userToken)
                .then(user => {
                    if(!user){
                        //if getUserByToken doesn't return a user, you are not a valid user, but are known to the server,
                        //so a 403 error fits best
                        return Promise.reject( errors.FORBIDDEN())
                    }
                    //by this point, all parameters were verified, so we can call the function
                    return data_mem.createGroup(user.id,groupName, groupDesc)
                    })
                .catch(err => {
                    return Promise.reject(err || errors.GENERAL_ERROR());
                })
        
    }

    function getAllGroups(userToken, limit = 10){

        if(!userToken){
            //this lack of userToken could also throw a 400 bad request, but I thought this would show the user
            //more clearly that their error was the missing user auth
            return Promise.reject(errors.NOT_AUTHORIZED())
        }

        return data_mem.getUserByToken(userToken)
            .then(user => {
                if(!user){
                    //if getUserByToken doesn't return a user, you are not a valid user, but are known to the server,
                    //so a 403 error fits best
                    return Promise.reject(errors.FORBIDDEN())
                }
                return data_mem.getAllGroups(user.id)
            })
            .then(groups => {
                //DON'T USE GROUPS.SLICE, IT DOESN'T WORK
                return groups
            })
            .catch(err =>{
                return Promise.reject(err)
            })    

            
    }

    function createNewUser(name, token, password){
        if(!name || !token){
            //if there is no name or token, it is a bad request
            return Promise.reject(errors.BAD_REQUEST())
        }
        return data_mem.getUserByToken(token)
            .then(user => {
                if(user){
                    //if the user already exists, why are they creating a new user with the same credentials?
                    //in practice, this doesn't ever happen because the token is generated at run time outside of user control
                    return Promise.reject(errors.GENERAL_ERROR())
                }
            })
            .catch(() => {
                //we are able to not just reject because the only rejection this function can receive is forbidden which 
                //means this user doesn't exist yet
                
            })
            .then(() => {
                return data_mem.addUser(name, token, password)
            })
            .catch(err => {
                console.log("error")
                console.log(err)
                throw err;
            })
            .then(newUser =>{
                return Promise.resolve(newUser)
            })
            

    }

    function editGroup(userToken, groupId, groupDesc, newName){

            if(!userToken || !groupId || !groupDesc || !newName){
                return Promise.reject(errors.BAD_REQUEST())
            }
            return data_mem.getUserByToken(userToken)
                .then(user => {
                    if(!user){
                        return Promise.reject(errors.NOT_AUTHORIZED())
                    }

                    return data_mem.getAGroup(user.id, groupId)
                        .then(() => {
                            return data_mem.editGroup(user.id, groupId, groupDesc, newName)
                        })

                })
                .then(group => {
                    return Promise.resolve(group)
                })
                .catch(err =>{
                    return Promise.reject(err)
                })

    }
    function getAGroup(userToken, groupId){

            if(!userToken || !groupId){
                return Promise.reject(errors.BAD_REQUEST())
            }
            return data_mem.getUserByToken(userToken)
                .then(user => {
                    if(!user){
                        return Promise.reject(errors.NOT_AUTHORIZED())
                    }
            
                    return data_mem.getAGroup(user.id, groupId)
                        
                })
                .then(group =>{
                    return Promise.resolve(group)
                })
                .catch(err => {
                    return Promise.reject(err)
                })
        
    }
    function deleteGroup(userToken, groupId){

            if(!userToken || !groupId){
                return Promise.reject(errors.BAD_REQUEST())
            }
            
            return data_mem.getUserByToken(userToken)
                .then(user=> {
                    
                    if(!user){
                        return Promise.reject(errors.NOT_AUTHORIZED())
                    }else{
                        return data_mem.deleteGroup(user.id, groupId) 
                    }
                })
                .then(() => {
                    return Promise.resolve()
                })
                .catch(err => {
                    return Promise.reject(err)
                })

    }

    function addTeams(groupId, userToken, teamId, leagueId, season) {

            if(!groupId || !userToken || !teamId || !leagueId || !season){
                return Promise.reject(errors.BAD_REQUEST())
            }

            return data_mem.getUserByToken(userToken)
                .then(user => {
                    if (!user) {
                        return Promise.reject(errors.NOT_AUTHORIZED());
                    }
                    return Promise.all([
                        fapi_data.getClubById(teamId),
                        fapi_data.getLeagueById(leagueId),
                        data_mem.getAGroup(user.id, groupId)
                    ])
                })
                .then(([teamDataResponse, leagueDataResponse, group])=>{
                    const league = leagueDataResponse.response.find(l => l.league.id == leagueId)
                    

                    const leagueName = league.league.name;
                    
                    if(!group){
                        return Promise.reject(errors.NOT_FOUND(groupId))
                    }
                    return data_mem.addTeams(
                        group.userId,
                        group.id,
                        teamDataResponse.id,
                        teamDataResponse.name,
                        leagueName,
                        leagueId,
                        season,
                        teamDataResponse.stadium
                    )
                })
                .then(() => {
                    return Promise.resolve()
                })
                .catch(err =>{
                    return Promise.reject(err)
                })

    }

    function deleteTeam(groupId, userToken, teamId, leagueId, season){
        if(!groupId || !userToken || !teamId || !leagueId || !season){
            return Promise.reject(errors.BAD_REQUEST())
        }

        return data_mem.getUserByToken(userToken)
            .then(user => {
                if(!user){
                    return Promise.reject(errors.NOT_AUTHORIZED())
                }
                return data_mem.getAGroup(user.id, groupId)
            })    
            .then(group => {
                //this is sort of cheating, we should be getting userId from a user, but we're getting it from the group
                //it's not dangerous, because we already verified everything for getting the group
                return data_mem.deleteTeam(group.userId, groupId, teamId, leagueId, season)
            })
            .then(() => {
                return Promise.resolve()
            })
            .catch(err => {
                return Promise.reject(err)
            })


        
    }


    function validateUser(username, password){
        return data_mem.getUserByName(username)
                .then(user => {
                    if(user.password === password) return Promise.resolve({userName : user.name , token : user.token})
                    else return Promise.reject(errors.INVALID_CREDENTIALS())
                })
    }

    return{
        getClubByName,
        getLeagueByTeam,
        createGroup,
        getAllGroups,
        createNewUser,
        validateUser,
        editGroup,
        getAGroup,
        deleteGroup,
        addTeams,
        deleteTeam
    }
}