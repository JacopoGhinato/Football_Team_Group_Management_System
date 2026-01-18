// this module makes the fetchs for the API

import { response } from "express";
import errors from "./errors/appErrors.js"

//fapi keys: switch which one you use so we don't have a key that's blocked
//Arianna: "cd68c213205b3df6d7943f947be3dc6c"
//David:"4acad3ee6d5ace6fed85590305f2f25c"
//Jacopo: "bdc1579cb2b1fe4edc0cfc92e373e312"
  
const myKey = "cd68c213205b3df6d7943f947be3dc6c"


function getClubByName(clubName){
  const fetchString = `https://v3.football.api-sports.io/teams?name=${clubName}`
    return fetch(fetchString,
        {
            headers: {
              "x-apisports-key" : myKey
            }
        })
        .then(data => data.json()) 
        .then(teams => {
            const jsonTeams = teams.response
            const myTeam = jsonTeams.find(team => team.team.name === clubName)
            //console.log("getClubByName:",myTeam)
            if (myTeam) {
                // Ritorna l'oggetto desiderato con le proprietà specifiche
                // Return the boject with the proprierties
                return Promise.resolve( {
                    id: myTeam.team.id,
                    name: myTeam.team.name,
                    stadium: myTeam.venue.name,
                    logo:myTeam.team.logo
                });
            } else {
                // If team is not found
                return null;
            }
        })
        .catch(() => {
            return Promise.reject(errors.GENERAL_ERROR())
        });
    }
function getLeaguesByTeam(teamId) {
  const fetchString = "https://v3.football.api-sports.io/leagues?team=" + teamId;
  return fetch(fetchString, {
      headers: {
          "x-apisports-key": myKey
      }
  })
  .then(data => data.json()) 
  .then(leagues => {
    //console.log("getLeaguesByTeam",leagues)
    return Promise.resolve(leagues.response)
  })
  .catch(() => {
      return Promise.reject(errors.GENERAL_ERROR());
  });
}
function getClubById(id){

    const fetchString = `https://v3.football.api-sports.io/teams?id=${id}`
    return fetch(fetchString,
        {
            headers: {
              "x-apisports-key" : myKey
            }
        })
        .then(data => data.json()) 
        .then(teams => {
            const jsonTeams = teams.response
            const myTeam = jsonTeams.find(team => team.team.id == id)
            
            if (myTeam) {
                // Ritorna l'oggetto desiderato con le proprietà specifiche
                // Return the boject with the proprierties
                return Promise.resolve( {
                    id: myTeam.team.id,
                    name: myTeam.team.name,
                    stadium: myTeam.venue.name,
                    logo:myTeam.team.logo
                });
            } else {
                // If team is not found
                return null;
            }
        })
        .catch(() => {
            return Promise.reject(errors.GENERAL_ERROR())
        });

}
function getLeagueById(id){
  const fetchString = `https://v3.football.api-sports.io/leagues?id=${id}`;
  return fetch(fetchString, {
      headers: {
          "x-apisports-key": myKey
      }
  })
  .then(data => data.json()) 
  .then(leagues => {
    return Promise.resolve(leagues)
  })
  .catch(() => {
      return Promise.reject(errors.GENERAL_ERROR());
  });

}


export const fapi_data = {
    getClubByName,
    getLeaguesByTeam,
    getClubById,
    getLeagueById
    
}

export default fapi_data