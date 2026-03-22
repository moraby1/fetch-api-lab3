// Event Listeners
$("#zip").on("change", displayCity);
$("#pwd").on("focus", displayPwd);
$("#username").on("change", checkUsername);
$("#state").on("change", displayCounties);

// Intercept form submission for validation
// Change the event listener to handle the async nature of the validation
$("#signupForm").on("submit", async function(e) {
    // 1. ALWAYS stop the form from submitting immediately
    e.preventDefault(); 
    
    // 2. Wait for the validation to finish
    let isValid = await validateForm(); 
    
    // 3. If valid, manually trigger the submission
    if (isValid) {
        console.log("Form is valid! Redirecting...");
        this.submit(); 
    } else {
        console.log("Form is invalid. Errors displayed.");
    }
});

async function validateForm() {
    $("#formErrors").hide().html("");
    let isValid = true;
    let errors = [];

    // Get values
    let username = $("#username").val();
    let password = $("#pwd").val();
    let passwordConfirm = $("#pwdConfirm").val();

    if (username.length < 3) {
        errors.push("Username must be at least 3 characters.");
        isValid = false;
    }

    if (password.length < 6) {
        errors.push("Password must be at least 6 characters.");
        isValid = false;
    }

    if (password !== passwordConfirm) {
        errors.push("Passwords do not match.");
        isValid = false;
    }

    if (!isValid) {
        $("#formErrors").show().html(errors.join("<br>"));
    }
    
    return isValid;
}

// API Functions
async function getStates() {
    let url = `https://csumb.space/api/allStatesAPI.php`;
    let data = await fetchData(url);
    $("#state").html("<option value=''>- Select State -</option>");
    data.forEach(state => {
        $("#state").append(`<option value="${state.usps}">${state.state}</option>`);
    });
}

// Call on load (Rubric #6)
getStates();

async function displayCounties() {
    let url = `https://csumb.space/api/countyListAPI.php?state=${$("#state").val()}`;
    let data = await fetchData(url);
    $("#county").html("<option value=''>- Select County -</option>");
    data.forEach(county => {
        $("#county").append(`<option value="${county.county}">${county.county}</option>`);
    });
}

async function displayCity() {
    let zipCode = $("#zip").val();
    let url = `https://csumb.space/api/cityInfoAPI.php?zip=${zipCode}`;
    let data = await fetchData(url);

    if (!data || data === false) {
        $("#cityError").text("Zip code not found");
        $("#city, #lat, #long").text("");
    } else {
        $("#cityError").text("");
        $("#city").text(data.city);
        $("#lat").text(data.latitude);
        $("#long").text(data.longitude);
    }
}

async function checkUsername() {
    let un = $("#username").val();
    let url = `https://csumb.space/api/usernamesAPI.php?username=${un}`;
    let data = await fetchData(url);
    let msg = data.available ? "Username Available" : "Username NOT Available";
    let color = data.available ? "#27ae60" : "#e74c3c";
    $("#usernameError").text(msg).css("color", color).css("font-weight", "bold");
}

async function displayPwd() {
    let url = `https://csumb.space/api/suggestedPassword.php?length=8`;
    let data = await fetchData(url);
    $("#sPwd").text("Suggested: " + data.password);
}

async function fetchData(url) {
    let response = await fetch(url);
    return await response.json();
}