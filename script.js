const commentsDiv = document.getElementById("comments");
const form = document.getElementById("commentForm");

function loadComments() {
    fetch("/comments")
        .then(res => res.json())
        .then(data => {
            commentsDiv.innerHTML = "";

            data.forEach(comment => {
                const div = document.createElement("div");
                div.classList.add("comment");
                div.innerHTML = `
                    <strong>${comment.author}</strong> 
                    <strong>(${comment.date || ""})</strong>
                    <p>${comment.comment}</p>
                    <strong>ID: ${comment.id}</strong> 
                `;
                commentsDiv.appendChild(div);
            });
        });
}

form.addEventListener("submit", e => {
    e.preventDefault();

    const author = document.getElementById("author").value.trim();
    const comment = document.getElementById("comment").value.trim();

    if (!author || !comment) {
        alert("Wszystkie pola są wymagane!");
        return;
    }

    fetch("/comments", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ author, comment })
    })
    .then(res => res.json())
    .then(() => {
        form.reset();
        loadComments();
    });
});

loadComments();
