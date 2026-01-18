import crypto from "crypto" //this shouldn't be needed but the randomUUID function wasn't working so this solved it
import {convertToHttpError} from './errors/httpErrors.js'

export function webApiFunctions(services){

    function getClubByName(request, response){
        //Search clubs by name (using URI https://v3.football.api-sports.io/teams?name=)
        //also check for a limit
        //since it's using a fetch, it will need to call some function from the services block
        const teamName = request.query.name;
        const limit = request.query.limit
        //call function in services that knows how to handle API calls
        //const teamInfo=JSON.stringify (services.getClubByName(teamName, limit))

        services.getClubByName(teamName, limit)
            .then(TeamInfo => {
                response.status(200).json({
                    message: "Club printed",
                    data: TeamInfo
                    })
            })
            .catch(error => {
                const httpErr = convertToHttpError(error)
                response.status(httpErr.status).json(httpErr.body)
                })

    }


    function getLeaguesByTeam(request, response){
        //Search all leagues by team (using URI https://v3.football.api-sports.io/leagues?team=)
        //also check for a limit
        //since it's using a fetch, it will need to call some function from the services block
        const teamName = request.query.id;
        const limit = parseInt(request.query.limit);

    services.getLeagueByTeam(teamName, limit)
        .then(leagues => {
            // Extract the league names
            const leagueNames = leagues.map(league => league.name);
            
            // Respond with the league names
            response.status(200).json({
                message: "Leagues printed",
                leagueNames: leagueNames
            })
        })
        .catch(error => {
                const httpErr = convertToHttpError(error)
                response.status(httpErr.status).json(httpErr.body)
                })
            //update this block to avoid repetition of code
            
    }

    function createGroup(request, response){
        //Create group providing its name and description
        //check the request body to see the group name and description
        //call the corresponding function from the services block which probably has a way to store info
        const userToken = request.header('Authorization')
        const groupName = request.body.name
        const groupDesc = request.body.description

        services.createGroup(userToken, groupName, groupDesc)
            .then(()=> {
                response
                .status(201)
                .json({
                    message: "Group created"
                    })
            })
            .catch(error => {
                console.log(error)
                const httpErr = convertToHttpError(error)
                response.status(httpErr.status).json(httpErr.body)
                })
            
        
    }

    function editGroup(request, response){
        //Edit group by changing its name and description
        //check the request body to see the group name and description

        const userToken = request.header('Authorization')
        const groupId = request.params.groupId

        
        const groupDesc = request.body.description
        
        const newName = request.body.name
        

        services.editGroup(userToken, groupId, groupDesc, newName)
            .then(group => {
                response
                .status(200)
                .json({
                    message: "Group printed",
                    data: group
                    })
            })
            .catch(error => {
                const httpErr = convertToHttpError(error)
                response.status(httpErr.status).json(httpErr.body)
                })
            
    }

    function listAllGroups(request, response){
        //List all groups
        //also check for a limit

        const limit = parseInt(request.params.limit);

        const userToken = request.header('Authorization')
        
        services.getAllGroups(userToken,limit)
            .then(groups => {
                

                response 
                    .status(200)
                    .json({
                        message: "Groups printed",
                        data: groups
                        })
            })
            .catch(error => {
                const httpErr = convertToHttpError(error)
                response.status(httpErr.status).json(httpErr.body)
                })
    }

    function deleteGroup(request, response){
        //Delete a group

        const userToken = request.header('Authorization')
        const groupId = request.params.groupId

        services.deleteGroup(userToken, groupId)
            .then(() => {
                response
                .status(200)
                .json({
                    message: "Group deleted"
                    })
                })
            .catch(error => {
                if (!response.headersSent) {
                    const httpErr = convertToHttpError(error);
                    response.status(httpErr.status).json(httpErr.body);
                } else {
                    console.error("Attempted to send response after headers were sent:", error);
                }
                })

    }

    function getAGroup(request, response){
        //Get the details of a group, with its name and description and the list of its 
        //teams with Team and Stadium names, league name and Season.
        const groupId = request.params.groupId
        const userToken = request.header('Authorization') 
        services.getAGroup(userToken, groupId)
            .then(group =>{
                
                response
                    .status(200)
                    .json({
                        message: "Group printed",
                        data: group
                        })
                })
            .catch(error => {
                const httpErr = convertToHttpError(error)
                response.status(httpErr.status).json(httpErr.body)
                })
        

    }

    function addTeams(request, response){
        //Add a team, in a given league and season for a group (with this operation, 
        //the teamId, leagueId and season must be stored in the local data)

        const groupId = request.params.groupId
        const userToken = request.header('Authorization')
        const teamId = request.body.TeamId
        const leagueId = request.body.LeagueId
        const season = request.body.Season
        
        services.addTeams(groupId, userToken, teamId, leagueId, season)
            .then(() => {
                response
                    .status(200)
                    .json({
                        message: "Team added"
                        })
                })
            .catch(error => {
                const httpErr = convertToHttpError(error)
                response.status(httpErr.status).json(httpErr.body)
                })
        
    }

    function removeTeam(request, response){
        //Remove a team from a group

        const groupId = request.params.groupId
        const userToken = request.header('Authorization')
        const teamId = request.body.TeamId
        const leagueId = request.body.LeagueId
        const season = request.body.Season

        services.deleteTeam(groupId, userToken, teamId, leagueId, season)
            .then(() => {
                response    
                    .status(200)
                    .json({
                        message: "Team removed"
                        })
                })
            .catch(error => {
                const httpErr = convertToHttpError(error)
                console.log(error)
                response.status(httpErr.status).json(httpErr.body)
                })
    }

    function createNewUser(request, response){
        //Create new user, given its username For all group operations, 
        //a user token must be sent in the Authorization header using a Bearer Token. 
        //This token is generated at user creation, and consists of a UUID string, 
        //obtained from the crypto.randomUUID() method.

        const userName = request.params.userName
        const userToken = crypto.randomUUID()
        services.createNewUser(userName, userToken)
            .then(() => {
                response
                    .status(201)
                    .json({
                        message: "User created. Your Token is:",
                        data: userToken
                        })
            })
            .catch(error => {
                const httpErr = convertToHttpError(error)
                response.status(httpErr.status).json(httpErr.body)
                })
        
        
    }

    return {
    getClubByName,
    getLeaguesByTeam,
    createGroup,
    editGroup,
    listAllGroups,
    deleteGroup,
    getAGroup,
    addTeams,
    removeTeam,
    createNewUser
    }

}