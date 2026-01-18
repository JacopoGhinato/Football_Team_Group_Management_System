
//const token = "3fa85f64-5717-4562-b3fc-2c963f66afa6"

export function webUIFunctions(services){
    function home(request, response) {
        response.render("home")
    }

    async function getAllGroups(request, response){
        try{
            const token = getToken(request)
            const username = getUserName(request)
            
            const g = await services.getAllGroups(token)
            response.render("showGroups", {groups: g})
        }catch(e){
            response.render("showError", {error:e})
        }
    }

    async function getGroupsById(request, response){
        try{
            const t = getToken(request)
            const g = await services.getAGroup(t, request.params.groupId)
            response.render("showAGroup", {group:g, token:t})
        }catch(e){
            try {
                response.render("showError", { error: e });
            } catch (renderError) {
                console.error("Error rendering error page:", renderError);
                response.status(500).send("An unexpected error occurred.");
            }
        }
    }

    function createGroupView(request, response){
        response.render("createAGroup")
    }

    async function createGroup(request, response){
        try{
            const token = getToken(request)
            const group = await services.createGroup(token, request.body.groupName, request.body.groupDesc)
            
            response.status(303)
            response.set('location',`/groups`)
            response.end()
        
        }catch(e){
            response.render("showError", {error:e})
            }
        
    }

    async function deleteGroupView(request, response){
        try{
            const t = getToken(request)
            const g = await services.getAGroup(t, request.params.groupId)
            response.render("deleteGroup", {group:g,token:t})
        }catch(e){
            response.render("showError", {error:e})
        }
        
    }

    async function deleteGroup(request, response) {
        try{
            const token = getToken(request)
            await services.deleteGroup(token, request.params.groupId)
            response.status(303)
            response.set('location',`/groups`)
            response.end()
        }catch(e){
            response.render("showError", {error:e})
        }

    }

    async function addTeamView(request, response){
        try{
            const token = getToken(request)
            const g = await services.getAGroup(token, request.params.groupId)
            response.render("searchTeam", {group:g})
        }catch(e){
            response.render("showError", {error:e})
        }
        
    }
    function searchTeams(request, response){
        response.render("searchTeam")
    }

    async function addTeams(request, response){
        try{
            const token = getToken(request)
            await services.addTeams(request.body.groupId,token,request.params.teamId,request.params.leagueId, request.params.year)
            
            response.status(303)
            response.set('location',`/groups`)
            response.end()  ////THIS IS TO AVOID THE ADVICE FROM THE BROWSER when I DO A REFRESH,  CHECK IN FONDO PER CAPIRE NEL DETTAGLIO 
        
        }catch(e){
            response.render("showError", {error:e})
        }
        
    }


    async function removeTeams(request, response){
        try{
            const token = getToken(request)
            await services.deleteTeam(request.params.groupId, token, request.body.teamId,request.body.leagueId, request.body.season)
            
            response.status(303)
            response.set('location',`/groups`)
            response.end()
        
        }catch(e){
            response.render("showError", {error:e})
        }
        
    }

    async function editGroupView(request, response){
        try{
            const t= getToken(request)
            const g = await services.getAGroup(t, request.params.groupId)
            response.render("editGroup", {group:g,token:t})
        }catch(e){
            response.render("showError", {error:e})
        }
        
    }

    async function editGroup(request, response){
        try{
            const token = getToken(request)
            await services.editGroup(token,request.params.groupId, request.body.groupDesc, request.body.groupName)
            
            response.status(303)
            response.set('location',`/groups`)
            response.end()
        
        }catch(e){
            response.render("showError", {error:e})
        }
        
    }

    async function searchTeamsView(request, response) {
        try{
            const t = await services.getClubByName(request.query.name)
            response.render("searchLeague",{team:t})
        }catch(e){
            response.render("showError", {error:e})
        }
        
    }

    async function getLeagues(request, response) {
        try{
            const token = getToken(request)
            const l = await services.getLeagueByTeam(request.query.teamId)
            const g = await services.getAllGroups(token)
            const t = request.query.teamId
            response.render("leagues",{leagues:l, groups: g, team: t, token: token})
        }catch(e){
            response.render("showError", {error:e})
        }
        
    }

    function getToken(request) {
        return request.user && request.user.token;
    }

    function getUserName(request) {
        return request.user && request.user.userName;
    }


    return {
        home,
        getAllGroups,
        getGroupsById,
        createGroupView,
        createGroup,
        deleteGroup,
        deleteGroupView,
        addTeams,
        addTeamView,
        removeTeams,
        editGroup,
        editGroupView,
        searchTeamsView,
        getLeagues,
        searchTeams,
        getToken,
        getUserName
    }
}
