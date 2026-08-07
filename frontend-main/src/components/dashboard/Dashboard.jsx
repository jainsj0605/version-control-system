import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./dashboard.css";
import Navbar from "../Navbar";

const Dashboard = () => {
  const navigate = useNavigate();
  const [repositories, setRepositories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activityFeed, setActivityFeed] = useState([]);

  useEffect(() => {
    const userId = localStorage.getItem("userId");

    const fetchRepositories = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3002"}/repo/user/${userId}`
        );
        const data = await response.json();
        setRepositories(data.repositories || []);
      } catch (err) {
        console.error("Error while fetching repositories: ", err);
      }
    };

    fetchRepositories();
  }, []);

  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    if (searchQuery === "") {
      setSearchResults(repositories || []);
    } else {
      const filteredRepo = (repositories || []).filter((repo) =>
        repo.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(filteredRepo);
    }
  }, [searchQuery, repositories]);

  // Build the activity timeline from the user's repositories and commits
  useEffect(() => {
    const events = [];
    repositories.forEach((repo) => {
      // 1. Repo Creation Event
      events.push({
        id: `${repo._id}-create`,
        type: "create",
        repoName: repo.name,
        repoId: repo._id,
        date: new Date(repo.createdAt),
        description: repo.description,
      });

      // 2. Commit Push Event (if there is a pushed commit)
      if (repo.latestCommitId) {
        events.push({
          id: `${repo._id}-push`,
          type: "push",
          repoName: repo.name,
          repoId: repo._id,
          date: new Date(repo.updatedAt),
          commitId: repo.latestCommitId,
        });
      }
    });

    // Sort timeline chronologically (newest first)
    events.sort((a, b) => b.date - a.date);
    setActivityFeed(events);
  }, [repositories]);

  return (
    <>
      <Navbar />
      <div className="dashboard-page-container">
        <section id="dashboard">
          {/* Left Sidebar: User's Own Repositories (Like GitHub) */}
          <aside className="left-sidebar">
            <div className="sidebar-header">
              <h3>Repositories</h3>
              <button className="new-repo-btn" onClick={() => navigate("/create")}>
                New
              </button>
            </div>
            <div id="search">
              <input
                type="text"
                value={searchQuery}
                placeholder="Find a repository..."
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="user-repos-list">
              {searchResults.length > 0 ? (
                searchResults.map((repo) => (
                  <div
                    key={repo._id}
                    onClick={() => navigate(`/repo/${repo._id}`)}
                    className="mini-repo-card"
                  >
                    <svg className="repo-icon" viewBox="0 0 16 16" width="16" height="16">
                      <path fillRule="evenodd" d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8z" fill="currentColor"></path>
                    </svg>
                    <span className="repo-name-text">{repo.name}</span>
                  </div>
                ))
              ) : (
                <p className="no-repos-text">No repositories found. Click 'New' to create one!</p>
              )}
            </div>
          </aside>

          {/* Main Center Feed: Personalized Activity Timeline (Like GitHub) */}
          <main className="main-feed">
            <h2>All Activity</h2>
            <div className="activity-list">
              {activityFeed.length > 0 ? (
                activityFeed.map((event) => (
                  <div key={event.id} className="activity-item-card">
                    <div className="activity-card-header">
                      <span className="user-badge">You</span>
                      {event.type === "create" ? (
                        <span>
                          created a repository{" "}
                          <strong
                            className="clickable-link"
                            onClick={() => navigate(`/repo/${event.repoId}`)}
                          >
                            {event.repoName}
                          </strong>
                        </span>
                      ) : (
                        <span>
                          pushed a commit to{" "}
                          <strong
                            className="clickable-link"
                            onClick={() => navigate(`/repo/${event.repoId}`)}
                          >
                            {event.repoName}
                          </strong>
                        </span>
                      )}
                      <span className="activity-time">
                        {event.date.toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    {event.type === "create" && event.description && (
                      <p className="activity-details">{event.description}</p>
                    )}
                    {event.type === "push" && (
                      <div className="commit-badge">
                        <code>commit: {event.commitId.substring(0, 8)}...</code>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="welcome-card">
                  <h3>Welcome to GitHub!</h3>
                  <p>Create a repository and use your terminal CLI tool to push your files to see your activity timeline build up here.</p>
                  <button className="new-repo-btn" onClick={() => navigate("/create")}>
                    Get Started
                  </button>
                </div>
              )}
            </div>
          </main>

          {/* Right Sidebar: Upcoming Events */}
          <aside className="right-sidebar">
            <h3>Upcoming Events</h3>
            <ul className="events-list">
              <li>
                <strong>Tech Conference</strong>
                <p>Dec 15</p>
              </li>
              <li>
                <strong>Developer Meetup</strong>
                <p>Dec 25</p>
              </li>
              <li>
                <strong>React Summit</strong>
                <p>Jan 5</p>
              </li>
            </ul>
          </aside>
        </section>
      </div>
    </>
  );
};

export default Dashboard;
