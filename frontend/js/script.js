const enquiryForm = document.getElementById("enquiryForm");

enquiryForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const enquiry = {
        student_name: document.getElementById("studentName").value,
        age: Number(document.getElementById("age").value),
        phone: document.getElementById("phone").value,
        parent_name: document.getElementById("parentName").value,
        batch: document.getElementById("batch").value,
        experience: document.getElementById("experience").value,
        message: document.getElementById("message").value
    };

    console.log("Enquiry:", enquiry);

    try {

        const response = await fetch(
            "http://127.0.0.1:8000/api/enquiries",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(enquiry)
            }
        );

        const result = await response.json();

        console.log("Server response:", result);

        if (response.ok) {
            alert("Enquiry submitted successfully!");

            enquiryForm.reset();
        } else {
            alert("Failed to submit enquiry.");
        }

    } catch (error) {

        console.error("Error:", error);

        alert("Unable to connect to the server.");
    }

});