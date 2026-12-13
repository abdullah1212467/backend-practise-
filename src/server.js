import app from "./app.js";

let port = process.env.app_port || 3000;

app.listen(port, () => {
    console.log("server is running on http:localhost:", port);
});
