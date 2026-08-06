import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../Navbar";
import "./repositoryDetail.css";

const RepositoryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [repository, setRepository] = useState(null);
  const [newFileName, setNewFileName] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchRepoDetails = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3002"}/repo/${id}`
      );
      // Backend returns an array for fetchRepositoryById
      if (res.data && res.data.length > 0) {
        setRepository(res.data[0]);
      } else {
        alert("Repository not found!");
        navigate("/");
      }
      setLoading(false);
    } catch (err) {
      console.error("Error fetching repository details:", err);
      alert("Error loading repository.");
      navigate("/");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepoDetails();
  }, [id]);

  const handleAddFile = async (e) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    try {
      setActionLoading(true);
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3002"}/repo/update/${id}`,
        {
          content: newFileName,
          description: repository.description
        }
      );
      alert("File added successfully!");
      setNewFileName("");
      fetchRepoDetails(); // Refresh details
      setActionLoading(false);
    } catch (err) {
      console.error("Failed to add file:", err);
      alert("Failed to add file.");
      setActionLoading(false);
    }
  };

  const handleToggleVisibility = async () => {
    try {
      setActionLoading(true);
      await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3002"}/repo/toggle/${id}`
      );
      alert("Visibility updated successfully!");
      fetchRepoDetails(); // Refresh details
      setActionLoading(false);
    } catch (err) {
      console.error("Failed to toggle visibility:", err);
      alert("Failed to toggle visibility.");
      setActionLoading(false);
    }
  };

  const handleDeleteRepo = async () => {
    if (!window.confirm("Are you sure you want to delete this repository? This cannot be undone.")) {
      return;
    }

    try {
      setActionLoading(true);
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3002"}/repo/delete/${id}`
      );
      alert("Repository deleted successfully!");
      navigate("/");
    } catch (err) {
      console.error("Failed to delete repository:", err);
      alert("Failed to delete repository.");
      setActionLoading(false);
    }
  };

  if (loading || !repository) {
    return (
      <>
        <Navbar />
        <div className="repo-detail-loading">
          <p>Loading repository details...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="repo-detail-wrapper">
        <div className="repo-detail-container">
          <div className="repo-header-section">
            <div className="repo-title-row">
              <span className="owner-name">{repository.owner?.username}</span>
              <span className="separator">/</span>
              <h1 className="repo-name-heading">{repository.name}</h1>
              <span className={`visibility-badge ${repository.visibility ? "public" : "private"}`}>
                {repository.visibility ? "Public" : "Private"}
              </span>
            </div>
            {repository.description && (
              <p className="repo-description-text">{repository.description}</p>
            )}
          </div>

          <div className="repo-body-section">
            <div className="files-explorer-card">
              <div className="card-header">
                <h3>Files</h3>
              </div>
              <div className="files-list">
                {repository.content && repository.content.length > 0 ? (
                  repository.content.map((file, idx) => (
                    <div key={idx} className="file-item">
                      <svg className="file-icon" viewBox="0 0 16 16" width="16" height="16">
                        <path fillRule="evenodd" d="M3.75 1.5a.25.25 0 00-.25.25v11.5c0 .138.112.25.25.25h9.5a.25.25 0 00.25-.25V6h-2.75A1.75 1.75 0 019 4.25V1.5H3.75zm6.75.062V4.25c0 .138.112.25.25.25h2.688a.252.252 0 00-.011-.013l-2.914-2.914a.272.272 0 00-.013-.011zM2 1.75C2 .784 2.784 0 3.75 0h6.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v8.586A1.75 1.75 0 0113.25 15H3.75A1.75 1.75 0 012 13.25V1.75z" fill="currentColor"></path>
                      </svg>
                      <span className="file-name">{file}</span>
                    </div>
                  ))
                ) : (
                  <div className="no-files-message">
                    <p>This repository is empty. Stage and push files from your CLI, or add one below.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="repo-actions-panel">
              <div className="action-card">
                <h3>Add File</h3>
                <form onSubmit={handleAddFile} className="add-file-form">
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. index.html"
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    required
                  />
                  <button type="submit" className="action-btn add-btn" disabled={actionLoading}>
                    Add File
                  </button>
                </form>
              </div>

              <div className="action-card danger-zone">
                <h3>Danger Zone</h3>
                <div className="danger-actions">
                  <button
                    onClick={handleToggleVisibility}
                    className="action-btn toggle-visibility-btn"
                    disabled={actionLoading}
                  >
                    Change Visibility to {repository.visibility ? "Private" : "Public"}
                  </button>
                  <button
                    onClick={handleDeleteRepo}
                    className="action-btn delete-btn"
                    disabled={actionLoading}
                  >
                    Delete this repository
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RepositoryDetail;
