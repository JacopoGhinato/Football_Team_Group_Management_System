window.addEventListener('load', loadHandler);

function loadHandler(){
    const buttonUpdate = document.querySelector('#btn_delete')
    buttonUpdate.addEventListener('click', deleteGroupHandler)
}

function deleteGroupHandler(){
    const groupID = document.querySelector('#groupID').value.trim();
    const token = document.querySelector('#token').value

    if(!groupID || !token){
        
        document.querySelector('#message').innerHTML = 
            "<h1>TextEmpty</h1>"
        return
    }

    const options = {
        method : "DELETE",
        headers : {
            "Authorization": token,
            "Content-Type" : "application/json",
            "Accept" : "application/json"
        }
    }

    fetch(`/api/groups/${groupID}`, options)
        .then(resp => resp.json())
        .then(body =>{ 
            console.log(body)
            document.location.href=`/groups`
        })
}