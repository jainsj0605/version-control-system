import React, { useState } from "react";
import axios from "axios";
import Navbar from "../Navbar";
import "./createRepository.css";

const CreateRepository = () => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState(true); // true = public, false = private
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name) {
      alert("Repository name is required!");
      return;
    }

    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("You must be logged in to create a repository.");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:3002"}/repo/create`, {
        owner: userId,
        name: name,
        description: description,
        visibility: visibility,
        content: [],
        issues: []
      });

      alert("Repository created successfully!");
      window.location.href = "/";
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Failed to create repository!");
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="create-repo-wrapper">
        <div className="create-repo-box-wrapper">
          <div className="create-repo-heading">
            <h2>Create a new repository</h2>
            <p>A repository contains all project files, including the revision history.</p>
          </div>

          <form onSubmit={handleCreate} className="create-repo-box">
            <div className="form-group">
              <label htmlFor="repo-name" className="label">Repository name *</label>
              <input
                type="text"
                id="repo-name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="my-awesome-project"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="repo-desc" className="label">Description (optional)</label>
              <input
                type="text"
                id="repo-desc"
                className="input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of your project"
              />
            </div>

            <div className="form-group visibility-group">
              <label className="label">Visibility</label>
              <div className="radio-option">
                <input
                  type="radio"
                  id="public"
                  name="visibility"
                  checked={visibility === true}
                  onChange={() => setVisibility(true)}
                />
                <label htmlFor="public">
                  <strong>Public</strong> — Anyone on the internet can see this repository.
                </label>
              </div>
              <div className="radio-option">
                <input
                  type="radio"
                  id="private"
                  name="visibility"
                  checked={visibility === false}
                  onChange={() => setVisibility(false)}
                />
                <label htmlFor="private">
                  <strong>Private</strong> — You choose who can see this repository.
                </label>
              </div>
            </div>

            <button type="submit" className="create-btn" disabled={loading}>
              {loading ? "Creating..." : "Create repository"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreateRepository;
