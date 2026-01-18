import { expect } from 'chai';
import request from 'supertest';
import app from './foccacia-server.mjs'; // Import server

describe('TEST 1: GetClubByName - Benfica', () => {
    it('GET http://localhost:9000/api/teams?name=Benfica must return the correct club data', async () => {
        const response = await request(app)
            .get('/api/teams?name=Benfica') // GET
            .expect(200); 

        expect(response.body).to.deep.equal({
            message: "Club printed",
            data: {
                id: 211,
                logo: "https://media.api-sports.io/football/teams/211.png",
                name: "Benfica",
                stadium: "Estádio do Sport Lisboa e Benfica (da Luz)"
            }
        });
    });
});


describe('TEST 2: GetLeagueByTeam - Benfica', () => {
    let userToken;

    // Setup: Create a user to generate a token
    before(async () => {
        const userResponse = await request(app)
            .post('/api/users/Username') // Create user
            .expect(201); // Expect 201 Created
        userToken = userResponse.body.data; // Extract token
        expect(userToken).to.be.a('string'); // Token is a string
    });

    it('GET http://localhost:9000/api/leagues?id=211 must return the correct league', async () => {
        const response = await request(app)
            .get('/api/leagues?id=211') // Perform a GET request
            .set('Authorization', userToken) // Use the generated token
            .expect(200); // Expect 200 OK

        expect(response.body).to.deep.equal({
            message: "Leagues printed",
            leagueNames: [
                "Primeira Liga",
                "UEFA Champions League",
                "Taça de Portugal",
                "Super Cup",
                "AFC Cup",
                "International Champions Cup",
                "UEFA Europa League",
                "Taça da Liga",
                "Friendlies Clubs",
                "FIFA Club World Cup"
          ]
        });
    });
});

// Create User Token once  to avoid redundant code--------
//--------------------------------------------


describe('TEST 3: CreateGroup', () => {
    let userToken;
    before(async () => {
        const userResponse = await request(app)
            .post('/api/users/Username') //Create user
            .expect(201); // Expect 201 Created
        userToken = userResponse.body.data; //Extract token 
        expect(userToken).to.be.a('string'); //Token is a string
    });

    it('POST http://localhost:9000/api/groups must create a group named Favourite', async () => {
        // Step 2: Use the generated token to create a group
        const groupResponse = await request(app)
            .post('/api/groups')
            .set('Authorization', userToken) // Use the generated token
            .set('Content-Type', 'application/json')
            .send({
                name: "Favourite",
                description: "This is my group where I insert my favourite teams"
            })
            .expect(201); // Expect 201 Created

        expect(groupResponse.body).to.deep.equal({
            message: "Group created"
        });
    });
});

describe('TEST 4: CreateNewUser - Joao', () => {
    let userToken;
    before(async () => {
        const userResponse = await request(app)
            .post('/api/users/Username') //Create user
            .expect(201); // Expect 201 Created
        userToken = userResponse.body.data; //Extract token 
        expect(userToken).to.be.a('string'); //Token is a string
    });
    it('POST http://localhost:9000/api/users/Joao must create a user and return a valid token', async () => {
        const response = await request(app)
            .post('/api/users/Joao') // POST to create a user
            .expect(201); // Expect 201 Created, I can do only this because i don't know the exact value of the token 

        // Validate that the token is in a valid UUID format, without knowing the exact values
        const token = response.body.data;
        expect(token).to.match(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i, // Regex for UUID v4
            "Token should be a valid UUID"
        );
    });
});


describe('TEST 5: EditGroup - FavouriteEdit', () => {
    let userToken;

    before(async () => {
        const userResponse = await request(app)
            .post('/api/users/Username') //Create user
            .expect(201); // Expect 201 Created
        userToken = userResponse.body.data; //Extract token 
        expect(userToken).to.be.a('string'); //Token is a string
    });
    let groupId;
    it('PUT http://localhost:9000/api/groups/13 must edit a group with id:2', async () => {
        const createResponse = await request(app)   //first I create the group than I edit it
            .post('/api/groups') 
            .set('Authorization', userToken)
            .set('Content-Type', 'application/json') 
            .send({
                name: "Favourite",
                description: "This is my group where I insert my favourite teams"
            })
            .expect(201); 
        expect(createResponse.body.message).to.equal('Group created'); // group is created
        
        const listResponse = await request(app)
            .get('/api/groups') 
            .set('Authorization', userToken) 
            .expect(200); 
        const newGroup = listResponse.body.data.find(group => group.name === "Favourite");

        groupId = newGroup.id; //Extract the ID 
        //  Edit the new group with the correct ID
        const editResponse = await request(app)
            .put(`/api/groups/${groupId}`) 
            .set('Authorization', userToken)
            .set('Content-Type', 'application/json') 
            .send({
                name: "FavouriteEdit",
                description: "This is my group where I insert my fav teams EDIT"
            })
            .expect(200); 
        expect(editResponse.body.message).to.equal("Group printed");
        expect(editResponse.body.data.name).to.equal("FavouriteEdit");
        expect(editResponse.body.data.description).to.equal("This is my group where I insert my fav teams EDIT");
    });
});


describe('TEST 6: DeleteGroup', () => {
    let userToken;
    let groupId;
    before(async () => {
        const userResponse = await request(app)
            .post('/api/users/Username') // Create user
            .expect(201); // Expect 201 Created

        userToken = userResponse.body.data; // Extract token
        expect(userToken).to.be.a('string'); // Token is a string
    });
    it('DELETE http://localhost:9000/api/groups/14 must delete the created group', async () => {
        const createResponse = await request(app)
            .post('/api/groups')
            .set('Authorization', userToken)
            .set('Content-Type', 'application/json')
            .send({
                name: "Favourite",
                description: "This is my group where I insert my favourite teams"
            })
            .expect(201);
        expect(createResponse.body.message).to.equal('Group created'); // Confirm creation
        
        const listResponse = await request(app)
            .get('/api/groups')
            .set('Authorization', userToken)
            .expect(200);
        expect(listResponse.body.data).to.be.an('array');
        const createdGroup = listResponse.body.data.find(group => group.name === "Favourite");
        expect(createdGroup).to.exist;
        groupId = createdGroup.id; 
        expect(groupId).to.be.a('number');
    
        //Delete the group
        const deleteResponse = await request(app)
            .delete(`/api/groups/${groupId}`)
            .set('Authorization', userToken)
            .expect(200);
        expect(deleteResponse.body.message).to.equal('Group deleted');
        
        //Delete a group that doesn't exists (ERRORS CHECK)
        const deleteResponse1 = await request(app)
            .delete(`/api/groups/${groupId+1}`)
            .set('Authorization', userToken)
            .expect(404);
            expect(deleteResponse1.body.description).to.equal(groupId + 1 +' not found'); //I put an ID+1 so I'm sure that doesn't exists
    });
});