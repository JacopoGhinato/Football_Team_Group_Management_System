window.addEventListener('load', loadHandler);

function loadHandler(){
    document.querySelectorAll('.btn-add-team').forEach(button => {
        button.addEventListener('click', addTeamHandler);
    });
}

function addTeamHandler(){
    console.log("button clicked!!!")

    const row = event.target.closest('tr');
    const groupSelect = row.querySelector('.group-select');
    const groupID = groupSelect.value.trim();
    const teamId = row.querySelector('.team-id').value.trim();
    const token = row.querySelector('.token').value.trim();
    const leagueId = groupSelect.getAttribute('data-league-id');
    const season = groupSelect.getAttribute('data-season');

    console.log(groupID,teamId, leagueId, season, token)
    
    if(!groupID || !teamId || !leagueId || !season || !token){
        
        document.querySelector('#message').innerHTML = 
            "<h1>TextEmpty</h1>"
        return
    }

    const options = {
        method : "PUT",
        headers : {
            "Authorization": token,
            "Content-Type" : "application/json",
            "Accept" : "application/json"
        },
        body : JSON.stringify({
            "TeamId" : teamId,
            "LeagueId" : leagueId ,
            "Season": season
        } )
    }

    fetch(`/api/groups/${groupID}/teams`, options)
        .then(resp => resp.json())
        .then(body =>{ 
            console.log(body)
            document.location.href=`/groups/${groupID}`
        })
}