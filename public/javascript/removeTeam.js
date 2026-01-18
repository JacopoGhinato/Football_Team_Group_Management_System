// Function to handle page load.
function loadHandler() {
    // Select all elements with the class `.btn-remove-team` (likely remove buttons).
    document.querySelectorAll('.btn-remove-team').forEach(button => {
        // Add a `click` event listener to each button.
        button.addEventListener('click', removeTeamHandler);
    });
}

// Function to handle the removal of a team when the button is clicked.
function removeTeamHandler() {
    // Find the nearest parent `<td>` element of the clicked button (assumes button is inside the cell).
    const row = event.target.closest('td');

    // Extract the necessary data from the current row using CSS selectors.
    const groupID = row.querySelector('.group-id').value.trim(); // The group ID of the team.
    const teamId = row.querySelector('.team-id').value.trim();   // The ID of the team to be removed.
    const leagueId = row.querySelector('.league-id').value.trim(); // The league ID the team belongs to.
    const season = row.querySelector('.season').value.trim();     // The season identifier.
    const token = row.querySelector('.token').value.trim();       // Authorization token for API requests.

    // Check if any of the required values are missing.
    if (!groupID || !teamId || !leagueId || !season || !token) {
        // Display an error message if any field is empty.
        document.querySelector('#message').innerHTML = "<h1>TextEmpty</h1>";
        return; // Stop execution if data is incomplete.
    }

    // Create the options object for the `fetch` request.
    const options = {
        method: "DELETE", // HTTP DELETE method to remove the team.
        headers: {
            "Authorization": token,         // Add the authorization token to the request.
            "Content-Type": "application/json", // Specify the request format as JSON.
            "Accept": "application/json"        // Specify the expected response format as JSON.
        },
        // Add the body of the request, including the team and league information.
        body: JSON.stringify({
            TeamId: teamId,  // Include the team ID in the payload.
            LeagueId: leagueId, // Include the league ID in the payload.
            Season: season      // Include the season in the payload.
        })
    };

    // Send a DELETE request to the server using the `fetch` API.
    fetch(`/api/groups/${groupID}/teams`, options)
        .then(resp => resp.json()) // Parse the server's JSON response.
        .then(body => { 
            console.log(body); // Log the server's response for debugging.
            // Redirect the user back to the group page after the team is removed.
            document.location.href = `/groups/${groupID}`;
        });
}