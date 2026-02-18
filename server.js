const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5555;
const HOST = '127.0.0.1'

function komentarz(req,res){
    if (req.method === "GET" && req.url === "/comments") {
        fs.readFile("comments.json", "utf8", (err, dane) => {
            if (!err) {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(dane);
            }
            else{
                res.writeHead(500);
                res.end("Błąd serwera");
            }
        });
        return;
    }

    if (req.method === "POST" && req.url === "/comments") {
        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            const newComment = JSON.parse(body);

            if (!newComment.author || !newComment.comment) {
                res.writeHead(400);
                res.end("Niepoprawne dane");
            }

            fs.readFile("comments.json", "utf8", (err, data) => {
                let comments = JSON.parse(data);

                const newId = comments.length > 0
                    ? comments[comments.length - 1].id + 1
                    : 1;
                    

                const commentToAdd = {
                    id: newId,
                    author: newComment.author,
                    comment: newComment.comment,
                    date: new Date().toLocaleString()
                };

                comments.push(commentToAdd);

                fs.writeFile("comments.json", JSON.stringify(comments, null, 2), err => {
                    if (err) {
                        res.writeHead(500);
                        res.end("Błąd zapisu");
                    }

                    res.writeHead(201, { "Content-Type": "application/json" });
                    res.end(JSON.stringify(commentToAdd));
                });
            });
        });

        return;
    }

    let filePath = "." + (req.url === "/" ? "/index.html" : req.url);
    const extname = path.extname(filePath);

    const mimeTypes = {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "text/javascript",
        ".json": "application/json"
    };

    const contentType = mimeTypes[extname] || "text/plain";

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404);
            res.end("404 - Plik nie istnieje");
        } else {
            res.writeHead(200, { "Content-Type": contentType });
            res.end(content);
        }
    });
}

const serverWWW = http.createServer(komentarz)
serverWWW.listen(PORT, HOST, () => console.log(`Serwer WWW dziala pod adresem: ${HOST}:${PORT}`))
