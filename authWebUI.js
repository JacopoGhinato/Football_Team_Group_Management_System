import crypto from "crypto"
function authUiFunction(services){

    function getLogin(request, response){
        response.render('login')
    }

    function postLogin(request, response){
        const username = request.body.username
        const password = request.body.password

        services
            .validateUser(username, password)
            .then(user => login(request, user))
            .then(() => response.redirect('/groups'))
            .catch(() => response.status(401).send("Couldn't authenticate"))

    }

    function postLogout(request, response){
        request.logout(() => response.redirect('/'))

    }

    function login(request, user){
        
        return new Promise((resolve,reject) => {
            request.login(user, (error, result) =>{
                if(error) reject(error)
                else resolve(result)
            })
        })
    }

    function createNewUser(request, response){
        
        const username = request.body.userName
        const password = request.body.password
        const userToken = crypto.randomUUID()

        services.createNewUser(username, userToken, password)
            .then(user =>{ 
                //console.log(user)
                response.status(303)
                response.set('location',`/`)
                response.end()
            })
            .catch(err => {
                response.render("showError", {error:err})
            })

    }

    function createNewUserView(request, response){
        response.render('createUser')
    }

    return {
        getLogin,
        postLogin,
        postLogout,
        createNewUserView,
        createNewUser
    }

}

export default authUiFunction