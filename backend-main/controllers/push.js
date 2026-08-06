const fs = require("fs").promises;
const path = require("path");
const { s3, S3_BUCKET } = require("../config/aws-config");

async function pushRepo() {
  const repoPath = path.resolve(process.cwd(), ".customGit");
  const commitsPath = path.join(repoPath, "commits");

  try {
    // Read local config for repoId
    let repoId = "";
    try {
      const configData = await fs.readFile(path.join(repoPath, "config.json"), "utf8");
      const config = JSON.parse(configData);
      repoId = config.repoId || "";
    } catch (configErr) {
      console.log("Note: No repository link found. Run 'node index.js init <repoId>' to link this folder to the website.");
    }

    const commitDirs = await fs.readdir(commitsPath);
    if (commitDirs.length === 0) {
      console.log("No commits found to push. Create a commit first!");
      return;
    }

    let latestCommitId = "";
    let latestCommitFiles = [];

    for (const commitDir of commitDirs) {
      latestCommitId = commitDir;
      const commitPath = path.join(commitsPath, commitDir);
      const files = await fs.readdir(commitPath);
      latestCommitFiles = files.filter((f) => f !== "commit.json");

      for (const file of files) {
        const filePath = path.join(commitPath, file);
        const fileContent = await fs.readFile(filePath);
        const params = {
          Bucket: S3_BUCKET,
          Key: `commits/${commitDir}/${file}`,
          Body: fileContent,
        };

        await s3.upload(params).promise();
      }
    }

    console.log("All commits pushed to S3.");

    // If repoId is linked, notify the database about the latest commit files
    if (repoId && latestCommitId) {
      const port = process.env.PORT || 3002;
      const response = await fetch(`http://localhost:${port}/repo/push-commit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          repoId,
          commitId: latestCommitId,
          files: latestCommitFiles,
        }),
      });

      if (response.ok) {
        console.log("Repository database successfully updated with latest files!");
      } else {
        const errData = await response.json().catch(() => ({}));
        console.error("Failed to update database metadata:", errData.error || response.statusText);
      }
    }
  } catch (err) {
    console.error("Error pushing to S3 : ", err);
  }
}

module.exports = { pushRepo };
