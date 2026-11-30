CREATE DATABASE IF NOT EXISTS taskflow;
USE taskflow;

CREATE TABLE IF NOT EXISTS tasks (
    id INT NOT NULL AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
);

INSERT INTO tasks (title, completed)
SELECT 'Build the frontend container', FALSE
WHERE NOT EXISTS (SELECT 1 FROM tasks WHERE title = 'Build the frontend container');

INSERT INTO tasks (title, completed)
SELECT 'Create the backend REST API', TRUE
WHERE NOT EXISTS (SELECT 1 FROM tasks WHERE title = 'Create the backend REST API');

INSERT INTO tasks (title, completed)
SELECT 'Deploy the application to Kubernetes', FALSE
WHERE NOT EXISTS (SELECT 1 FROM tasks WHERE title = 'Deploy the application to Kubernetes');
