window.addEventListener('load', loadHandler);

function loadHandler(){
    const buttonUpdate = document.querySelector('#btn_update')
    buttonUpdate.addEventListener('click', editGroupHandler)
}

function editGroupHandler(){
    const groupID = document.querySelector('#groupID').value.trim();
    const newName = document.querySelector('#groupName').value;
    const groupDesc = document.querySelector('#groupDesc').value;
    const teams = document.querySelector('#teams').value.trim();
    const userID = document.querySelector('#userID').value.trim();
    const token = document.querySelector('#token').value


    if(!groupID || !newName || !groupDesc || !userID || !token){
        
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
            userId : userID,
            id : groupID,
            description: groupDesc,
            name: newName,
            teams: teams
        })
    }

    fetch(`/api/groups/${groupID}`, options)
        .then(resp => resp.json())
        .then(body =>{ 
            console.log(body)
            document.location.href=`/groups/${groupID}`
        })
}