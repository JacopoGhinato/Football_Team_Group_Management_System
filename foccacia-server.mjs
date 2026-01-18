import express from 'express';      // Core web framework for building the API
import authUiFunction from './authWebUI.js'  // Module for handling user authentication in the web UI
import {webApiFunctions} from './foccacia-web-api.mjs';
import {webUIFunctions} from './foccacia-web-site.js';
import {servicesFunctions} from './foccacia-services.mjs';
import data_mem from './foccacia-data-mem.mjs';
//import data_mem from './foccacia-data-elastic.mjs';
// Importing session and authentication middleware
import expressSession from 'express-session'   // Handles user sessions
import passport from 'passport' // Authentication library for managing user sessions

const services = servicesFunctions(data_mem);
const webApi = webApiFunctions(services);
const webUI = webUIFunctions(services);
const authWebUi = authUiFunction(services);


//this module is the handler of all calls and will then call functions from the correct modules
/* 

Search clubs by name (using URI https://v3.football.api-sports.io/teams?name=)

Search all leagues by team (using URI https://v3.football.api-sports.io/leagues?team=)

Manage favorite teams groups:

Create group providing its name and description
Edit group by changing its name and description
List all groups
Delete a group

Get the details of a group, with its name and description and the list of its 
 teams with Team and Stadium names, league name and Season.
Add a team, in a given league and season for a group (with this operation, 
 the teamId, leagueId and season must be stored in the local data)
Remove a team from a group
Create new user, given its username For all group operations, a user token must be sent in the 
 Authorization header using a Bearer Token. This token is generated at user creation, and consists of a 
 UUID string, obtained from the crypto.randomUUID() method.
*/
//GET/groups/:groupId/teams/:teamId/leagues/leagueId/season/:year
const app = express() // Setting up the express application

app.use(expressSession({secret : 'IPW 2025', resave : true, saveUninitialized : true}))// Configuring session management
app.use(passport.initialize()) // Initializes Passport for authentication
app.use(passport.session())

passport.serializeUser((user, done) => done(null, user)) // Serializes user to session
passport.deserializeUser((user, done) => done(null, user)) // Serializes user from session

app.set('view engine', 'hbs'); // Using Handlebars (hbs) as the templating engine

app.use(express.json()) // Parses JSON request bodies

app.use(express.urlencoded({extended:true})) // Parses URL-encoded request bodies

app.use(express.static("./public")) // Serving static files from the 'public' directory

app.get("/login", authWebUi.getLogin)
app.post("/logout", authWebUi.postLogout)
app.post("/login", authWebUi.postLogin)
app.get("/users", authWebUi.createNewUserView)
app.post("/users", authWebUi.createNewUser)

app.get("/api/teams", webApi.getClubByName)

//Search clubs by name

app.get("/api/leagues", webApi.getLeaguesByTeam)

//Search all leagues by team
app.post("/api/groups", webApi.createGroup)

//Create group providing its name and description

app.put("/api/groups/:groupId", webApi.editGroup)
//Edit group by changing its name and description

app.get("/api/groups", webApi.listAllGroups)
//List all groups
    
app.delete("/api/groups/:groupId", webApi.deleteGroup)
//Delete a group

app.get("/api/groups/:groupId", webApi.getAGroup)
//Get the details of a group,

app.put("/api/groups/:groupId/teams", webApi.addTeams)
//Add a team, in a given league and season for a group

app.delete("/api/groups/:groupId/teams",webApi.removeTeam)
//Remove a team from a group

app.post("/api/users/:userName", webApi.createNewUser)
//Create new user, given its username 

app.get("/", webUI.home)

app.get("/groups", webUI.getAllGroups)

app.get("/groups/:groupId", webUI.getGroupsById) 

app.get("/createGroups", webUI.createGroupView)

app.post("/groups", webUI.createGroup)

app.get("/teams",webUI.searchTeamsView)

app.get("/leagues", webUI.getLeagues)

app.get("/groups/:groupId/delete", webUI.deleteGroupView)

app.post("/groups/:groupId/delete", webUI.deleteGroup)

app.get("/groups/:groupId/teams", webUI.addTeamView)

app.get("/searchTeams", webUI.searchTeams)

app.post("/groups/team/:teamId/league/:leagueId/season/:year", webUI.addTeams)

app.post("/groups/:groupId/teams/delete", webUI.removeTeams)

app.get("/groups/:groupId/edit", webUI.editGroupView)

app.post("/groups/:groupId/edit", webUI.editGroup)

// Start the server
app.listen(9000, ()=>console.log("LISTENING..."))

export default app //export of app for tests