
import React, { useState, useEffect } from "react";

import {
  BookOpen,
  LayoutDashboard,
  Upload,
  Users,
  MessageCircle,
  Trophy,
  Coins,
  Search,
  Bell,
  FileText,
  Download,
  UserRound,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Flame,
  CheckCircle2
} from "lucide-react";

import "./App.css";
import "./Pomodoro.css";

// ----------------------------------
// INITIAL DEMO DATA
// ----------------------------------

const initialResources = [
  {
    id: 1,
    title: "DBMS Complete Notes",
    subject: "Database Management",
    author: "Rahul Sharma",
    credits: 5,
    type: "PDF"
  },
  {
    id: 2,
    title: "Operating System Notes",
    subject: "Operating Systems",
    author: "Priya Patel",
    credits: 3,
    type: "PDF"
  },
  {
    id: 3,
    title: "Java Programming Assignment",
    subject: "Programming",
    author: "Aman Verma",
    credits: 2,
    type: "PDF"
  },
  {
    id: 4,
    title: "Computer Networks Notes",
    subject: "Networking",
    author: "Sneha Shah",
    credits: 4,
    type: "PDF"
  }
];

const initialGroups = [
  {
    id: 1,
    name: "DBMS Study Circle",
    subject: "Database Management",
    members: 24
  },
  {
    id: 2,
    name: "Java Developers",
    subject: "Programming",
    members: 18
  },
  {
    id: 3,
    name: "Exam Preparation",
    subject: "General Studies",
    members: 35
  }
];

// ----------------------------------
// SAFE LOCAL STORAGE HELPERS
// ----------------------------------

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);

    return saved !== null ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error("Storage reading error:", error);
    return fallback;
  }
}

// ----------------------------------
// MAIN APPLICATION
// ----------------------------------

function App() {

  const [page, setPage] = useState("Dashboard");

  // Persistent credits
  const [credits, setCredits] = useState(() => {
    const saved = readStorage("studyCredits", 20);
    return Number.isFinite(saved) && saved >= 0 ? saved : 20;
  });

  // Persistent resources
  const [resources, setResources] = useState(() => {
    return readStorage("studyResources", initialResources);
  });

  // Persistent groups
  const [groups, setGroups] = useState(() => {
    return readStorage("studyGroups", initialGroups);
  });

  // Persistent joined groups
  const [joined, setJoined] = useState(() => {
    return readStorage("joinedGroups", []);
  });
  // Student profile information
  const [profileName, setProfileName] = useState(() =>
    readStorage("profileName", "Student")
  );

  const [profileBio, setProfileBio] = useState(() =>
    readStorage("profileBio", "Study With Me Community Member")
  );

  const [profilePhoto, setProfilePhoto] = useState(() =>
    readStorage("profilePhoto", "")
  );

  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(profileName);
  const [editBio, setEditBio] = useState(profileBio);

  // Search
  const [search, setSearch] = useState("");

  // Notification
  const [notice, setNotice] = useState("");

  // Upload form
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [file, setFile] = useState(null);

  // ----------------------------------
  // SAVE DATA AUTOMATICALLY
  // ----------------------------------

  useEffect(() => {
    try {
		localStorage.setItem("profileName", JSON.stringify(profileName));
		localStorage.setItem("profileBio", JSON.stringify(profileBio));
		localStorage.setItem("profilePhoto", JSON.stringify(profilePhoto));
      localStorage.setItem("studyCredits", JSON.stringify(credits));

      localStorage.setItem(
        "studyResources",
        JSON.stringify(resources)
      );

      localStorage.setItem(
        "studyGroups",
        JSON.stringify(groups)
      );

      localStorage.setItem(
        "joinedGroups",
        JSON.stringify(joined)
      );

    } catch (error) {
      console.error("Storage saving error:", error);
      setNotice(
        "Browser storage is full. Please remove some uploaded files."
      );
    }
	}, [
	  credits,
	  resources,
	  groups,
	  joined,
	  profileName,
	  profileBio,
	  profilePhoto
	]);

  // ----------------------------------
  // NOTIFICATION
  // ----------------------------------

  const notify = (message) => {
    setNotice(message);

    setTimeout(() => {
      setNotice("");
    }, 3000);
  };

  // ----------------------------------
  // EDIT PROFILE
  // ----------------------------------

  const saveProfile = (e) => {
    e.preventDefault();

    if (!editName.trim()) {
      notify("Please enter your name.");
      return;
    }

    setProfileName(editName.trim());
    setProfileBio(editBio.trim());
    setEditingProfile(false);
    notify("Profile updated successfully!");
  };

  // ----------------------------------
  // UPLOAD PROFILE PICTURE
  // ----------------------------------

  const handleProfilePhoto = (e) => {
    const selectedFile = e.target.files && e.target.files[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      notify("Please select an image file.");
      e.target.value = "";
      return;
    }

    const MAX_PROFILE_SIZE = 150 * 1024;

    if (selectedFile.size > MAX_PROFILE_SIZE) {
      notify("Please select an image smaller than 150 KB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setProfilePhoto(reader.result);
      notify("Profile picture updated. Save your profile details if you are editing them.");
    };

    reader.onerror = () => {
      notify("Unable to read this image.");
    };

    reader.readAsDataURL(selectedFile);
  };

  // ----------------------------------
  // DOWNLOAD RESOURCE
  // ----------------------------------

  const downloadResource = (resource) => {

    // Sample resources don't have actual files
    if (!resource.fileData) {
      notify("This sample resource has no attached file. Upload your own notes to test downloading.");
      return;
    }

    // Check credits
    if (credits < resource.credits) {
      notify("Not enough credits! Please upload notes to earn credits.");
      return;
    }

    try {

      const link = document.createElement("a");

      link.href = resource.fileData;
      link.download = resource.fileName || resource.title;

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      // Deduct credits
      setCredits(previous => previous - resource.credits);

      notify(
        "Download successful! " +
        resource.credits +
        " credits deducted."
      );

    } catch (error) {
      console.error(error);
      notify("Unable to download this file.");
    }
  };

  // ----------------------------------
  // UPLOAD RESOURCE
  // ----------------------------------

  const uploadResource = (e) => {

    e.preventDefault();

    if (!title.trim() || !subject.trim()) {
      notify("Please enter resource title and subject.");
      return;
    }

    if (!file) {
      notify("Please select a file to upload.");
      return;
    }

    // Allowed extensions
    const allowedTypes = [
      "pdf",
      "doc",
      "docx",
      "ppt",
      "pptx"
    ];

    const extension = file.name
      .split(".")
      .pop()
      .toLowerCase();

    if (!allowedTypes.includes(extension)) {
      notify("Only PDF, DOC, DOCX, PPT and PPTX files are allowed.");
      return;
    }

    // Maximum 300 KB per file for this browser demo
    const MAX_FILE_SIZE = 300 * 1024;

    if (file.size > MAX_FILE_SIZE) {
      notify("File is too large. Please select a file below 300 KB.");
      return;
    }

    const reader = new FileReader();

    const form = e.currentTarget;

    reader.onload = () => {

      const newResource = {
        id: Date.now(),
        title: title.trim(),
        subject: subject.trim(),
        author: "You",
        credits: 2,
        type: extension.toUpperCase(),
        fileName: file.name,
        fileData: reader.result,
        fileSize: file.size
      };

      try {

        // Save resource
        setResources(previous => [
          newResource,
          ...previous
        ]);

        // Reward credits
        setCredits(previous => previous + 2);

        // Clear form
        setTitle("");
        setSubject("");
        setFile(null);

        form.reset();

        notify("Notes uploaded successfully! You earned 2 credits.");

        // Navigate to Explore
        setPage("Explore Notes");

      } catch (error) {

        console.error(error);

        notify("Upload failed. Please try again.");

      }
    };

    reader.onerror = () => {
      notify("Unable to read this file.");
    };

    // Convert file into browser-readable data
    reader.readAsDataURL(file);
  };

  // ----------------------------------
  // JOIN STUDY GROUP
  // ----------------------------------

  const joinGroup = (group) => {

    if (joined.includes(group.id)) {
      notify("You already joined this group.");
      return;
    }

    setJoined(previous => [
      ...previous,
      group.id
    ]);

    setGroups(previous =>
      previous.map(g =>
        g.id === group.id
          ? { ...g, members: g.members + 1 }
          : g
      )
    );

    notify("Successfully joined " + group.name);
  };

  // ----------------------------------
  // NAVIGATION
  // ----------------------------------

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Explore Notes", icon: BookOpen },
    { name: "Upload Notes", icon: Upload },
    { name: "Study Groups", icon: Users },
    { name: "Study Room", icon: Timer },
    { name: "Chat Room", icon: MessageCircle },
    { name: "Leaderboard", icon: Trophy },
	{ name: "My Profile", icon: UserRound }
  ];

  // ----------------------------------
  // SEARCH FILTER
  // ----------------------------------

  const filtered = resources.filter(resource =>

    (
      resource.title +
      resource.subject +
      resource.author
    )
      .toLowerCase()
      .includes(search.toLowerCase())

  );

  // ----------------------------------
  // PROFILE STATISTICS
  // ----------------------------------

  const myResources = resources.filter((resource) => resource.author === "You");
  const notesShared = myResources.length;
  const contributionRank =
    notesShared >= 5 ? "Gold" : notesShared >= 2 ? "Silver" : "Bronze";

  // ----------------------------------
  // USER INTERFACE
  // ----------------------------------

  return (

    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <h2 className="logo">
          <BookOpen />
          Study<span>WithMe</span>
        </h2>

        <p className="menu-label">MENU</p>

        {navItems.map(item => {

          const Icon = item.icon;

          return (

            <button
              key={item.name}
              className={`nav-item ${
                page === item.name ? "active" : ""
              }`}
              onClick={() => setPage(item.name)}
            >

              <Icon size={19} />

              {item.name}

            </button>

          );

        })}

        {/* CREDIT BALANCE */}

        <div className="credit-box">

          <Coins size={25} color="#eab308" />

          <div>

            <small>Your Balance</small>

            <h3>{credits} Credits</h3>

          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main">

        {/* HEADER */}

        <header className="topbar">

          <div>

            <h3>{page}</h3>

            <p>Learn together. Grow together.</p>

          </div>

          <div className="top-right">

            <Bell />

            <div className="avatar">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" />
              ) : (
                profileName.charAt(0).toUpperCase()
              )}
            </div>

            <span>{profileName}</span>

          </div>

        </header>

        {/* NOTIFICATION */}

        {notice && (

          <div className="toast">

            {notice}

          </div>

        )}

        {/* ---------------------------------- */}
        {/* DASHBOARD */}
        {/* ---------------------------------- */}

        {page === "Dashboard" && (

          <>

            <section className="welcome">

              <div>

                <span className="welcome-tag">
                  YOUR LEARNING SPACE
                </span>

                <h1>Welcome back, {profileName}! 👋</h1>

                <p>
                  Share knowledge, discover resources and study together.
                </p>

                <button
                  onClick={() => setPage("Explore Notes")}
                >
                  Explore Resources →
                </button>

              </div>

              <BookOpen
                size={100}
                className="welcome-art"
              />

            </section>

            {/* STATISTICS */}

            <section className="stats">

              <div className="stat-card">

                <BookOpen />

                <p>Available Notes</p>

                <h2>{resources.length}</h2>

              </div>

              <div className="stat-card">

                <Coins />

                <p>My Credits</p>

                <h2>{credits}</h2>

              </div>

              <div className="stat-card">

                <Users />

                <p>Study Groups</p>

                <h2>{groups.length}</h2>

              </div>

              <div className="stat-card">

                <Trophy />

                <p>My Contributions</p>

                <h2>
                  {
                    resources.filter(
                      r => r.author === "You"
                    ).length
                  }
                </h2>

              </div>

            </section>

            {/* RECENT RESOURCES */}

            <section className="section">

              <div className="section-heading">

                <div>

                  <h2>Recent Study Resources</h2>

                  <p>
                    Discover useful materials shared by students.
                  </p>

                </div>

                <button
                  className="outline-btn"
                  onClick={() => setPage("Explore Notes")}
                >
                  View All
                </button>

              </div>

              <div className="resource-grid">

                {resources.slice(0, 3).map(resource => (

                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    onDownload={downloadResource}
                  />

                ))}

              </div>

            </section>

            {/* UPLOAD BANNER */}

            <section className="upload-banner">

              <div>

                <h2>Have useful notes?</h2>

                <p>
                  Share your knowledge and earn 2 credits!
                </p>

              </div>

              <button
                onClick={() => setPage("Upload Notes")}
              >

                <Upload size={18} />

                Upload Notes

              </button>

            </section>

          </>

        )}

        {/* ---------------------------------- */}
        {/* EXPLORE NOTES */}
        {/* ---------------------------------- */}

        {page === "Explore Notes" && (

          <section className="section">

            <h2>Explore Study Resources 📚</h2>

            <p>
              Find notes and assignments shared by students.
            </p>

            <div className="search-box">

              <Search />

              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search notes, subjects or authors..."
              />

            </div>

            <div className="resource-grid">

              {filtered.map(resource => (

                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  onDownload={downloadResource}
                />

              ))}

              {filtered.length === 0 && (

                <p>No resources found.</p>

              )}

            </div>

          </section>

        )}

        {/* ---------------------------------- */}
        {/* UPLOAD NOTES */}
        {/* ---------------------------------- */}

        {page === "Upload Notes" && (

          <section className="section">

            <h2>Share Your Knowledge 🚀</h2>

            <p>
              Upload your study materials and earn 2 credits.
            </p>

            <form
              className="upload-form"
              onSubmit={uploadResource}
            >

              <label>Resource Title</label>

              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. DBMS Unit 1 Notes"
                required
              />

              <label>Subject</label>

              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g. Database Management"
                required
              />

              <label>Select Study Material</label>

              <input
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                onChange={e => setFile(e.target.files[0] || null)}
                required
              />

              {file && (

                <p className="selected-file">
                  <FileText size={16} />
                  Selected: {file.name}
                  {" "}({(file.size / 1024).toFixed(1)} KB)
                </p>

              )}

              <div className="reward-info">

                <Coins color="#d69e19" />

                <span>
                  You'll earn 2 credits for sharing!
                </span>

              </div>

              <button
                className="submit-btn"
                type="submit"
              >

                <Upload size={18} />

                Share Resource

              </button>

              <p className="upload-hint">
                Supported formats: PDF, DOC, DOCX, PPT, PPTX.
                Maximum file size: 300 KB.
              </p>

            </form>

          </section>

        )}

        {/* ---------------------------------- */}
        {/* STUDY GROUPS */}
        {/* ---------------------------------- */}

        {page === "Study Groups" && (

          <section className="section">

            <h2>Find Your Study Community 👥</h2>

            <p>
              Connect with students who share your interests.
            </p>

            <div className="resource-grid">

              {groups.map(group => (

                <div
                  className="resource-card"
                  key={group.id}
                >

                  <div className="group-icon">

                    <Users size={28} />

                  </div>

                  <h3>{group.name}</h3>

                  <p>{group.subject}</p>

                  <p>{group.members} members</p>

                  <button
                    className="download-btn"
                    onClick={() => joinGroup(group)}
                  >

                    {joined.includes(group.id)
                      ? "Joined ✓"
                      : "Join Group"}

                  </button>

                </div>

              ))}

            </div>

          </section>

        )}

        {/* ---------------------------------- */}
        {/* POMODORO STUDY ROOM */}
        {/* ---------------------------------- */}

        {page === "Study Room" && (
          <PomodoroStudyRoom profileName={profileName} />
        )}

        {/* ---------------------------------- */}
        {/* CHAT ROOM */}
        {/* ---------------------------------- */}

        {page === "Chat Room" && <ChatRoom />}

        {/* ---------------------------------- */}
        {/* LEADERBOARD */}
        {/* ---------------------------------- */}

        {page === "Leaderboard" && (

          <section className="section">

            <h2>Top Contributors 🏆</h2>

            <p>
              Students sharing knowledge with the community.
            </p>

            <div className="leader-list">

              {[
                { name: "Rahul Sharma", score: 450 },
                { name: "Priya Patel", score: 380 },
                { name: "Aman Verma", score: 320 },
                { name: "Sneha Shah", score: 280 },
                { name: profileName, score: credits }
              ]

                .sort((a, b) => b.score - a.score)

                .map((user, index) => (

                  <div
                    className="leader-row"
                    key={user.name}
                  >

                    <strong>#{index + 1}</strong>

                    <div className="avatar">
                      {user.name[0]}
                    </div>

                    <span>{user.name}</span>

                    <b>{user.score} credits</b>

                  </div>

                ))}

            </div>

          </section>

        )}

        {/* FOOTER */}

		{/* MY PROFILE */}

        {page === "My Profile" && (

          <section className="section">

            <div className="profile-heading">
              <div>
                <h2>My Student Profile 🎓</h2>
                <p>Manage your identity and celebrate your learning journey.</p>
              </div>

              <button
                className="edit-profile-btn"
                onClick={() => {
                  if (editingProfile) {
                    setEditingProfile(false);
                  } else {
                    setEditName(profileName);
                    setEditBio(profileBio);
                    setEditingProfile(true);
                  }
                }}
              >
                {editingProfile ? "Cancel" : "✏️ Edit Profile"}
              </button>
            </div>

            {editingProfile && (
              <form className="edit-profile-form" onSubmit={saveProfile}>
                <h3>Edit Your Details</h3>

                <label htmlFor="profile-name">Student Name</label>
                <input
                  id="profile-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />

                <label htmlFor="profile-bio">About Me</label>
                <textarea
                  id="profile-bio"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Write something about yourself..."
                  rows="3"
                />

                <label htmlFor="profile-picture">Profile Picture</label>
                <input
                  id="profile-picture"
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePhoto}
                />

                <p className="upload-hint">
                  Choose an image smaller than 150 KB.
                </p>

                <button className="submit-btn" type="submit">
                  Save Profile
                </button>
              </form>
            )}

            <div className="profile-card">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Student profile"
                  className="profile-avatar profile-photo"
                />
              ) : (
                <div className="profile-avatar">
                  {profileName.charAt(0).toUpperCase()}
                </div>
              )}

              <h2>{profileName}</h2>
              <p>{profileBio || "Study With Me Community Member"}</p>
              <span className="profile-badge">✨ Active Learner</span>
            </div>

            <div className="stats">
              <div className="stat-card">
                <BookOpen />
                <p>Notes Shared</p>
                <h2>{notesShared}</h2>
              </div>

              <div className="stat-card">
                <Coins />
                <p>Current Credits</p>
                <h2>{credits}</h2>
              </div>

              <div className="stat-card">
                <Users />
                <p>Groups Joined</p>
                <h2>{joined.length}</h2>
              </div>

              <div className="stat-card">
                <Trophy />
                <p>Contribution Rank</p>
                <h2>{contributionRank}</h2>
              </div>
            </div>

            <div className="achievement-section">
              <h2>🏆 My Achievements</h2>
              <p>Keep contributing to unlock new achievements.</p>

              <div className="achievement-grid">
                <div className={`achievement-card ${notesShared >= 1 ? "unlocked" : "locked"}`}>
                  <div className="achievement-icon">🌱</div>
                  <h3>First Contributor</h3>
                  <p>Upload your first study resource.</p>
                  <span>{notesShared >= 1 ? "✓ Unlocked" : "🔒 Locked"}</span>
                </div>

                <div className={`achievement-card ${notesShared >= 3 ? "unlocked" : "locked"}`}>
                  <div className="achievement-icon">⭐</div>
                  <h3>Active Contributor</h3>
                  <p>Upload 3 study resources.</p>
                  <span>{notesShared >= 3 ? "✓ Unlocked" : "🔒 Locked"}</span>
                </div>

                <div className={`achievement-card ${notesShared >= 5 ? "unlocked" : "locked"}`}>
                  <div className="achievement-icon">👑</div>
                  <h3>Knowledge Champion</h3>
                  <p>Upload 5 study resources.</p>
                  <span>{notesShared >= 5 ? "✓ Unlocked" : "🔒 Locked"}</span>
                </div>
              </div>

              <div className="progress-card">
                <div className="progress-heading">
                  <strong>Contribution Progress</strong>
                  <span>{notesShared} / 5</span>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min((notesShared / 5) * 100, 100)}%` }}
                  />
                </div>

                <p>
                  {notesShared >= 5
                    ? "Congratulations! You are a Knowledge Champion."
                    : `Upload ${5 - notesShared} more resource(s) to reach Knowledge Champion.`}
                </p>
              </div>
            </div>

            <div className="resource-card profile-resources">
              <h3>📚 My Uploaded Resources</h3>

              {myResources.length === 0 ? (
                <p>You haven't shared any notes yet.</p>
              ) : (
                myResources.map((resource) => (
                  <div className="profile-resource" key={resource.id}>
                    <FileText />
                    <div>
                      <strong>{resource.title}</strong>
                      <p>{resource.subject}</p>
                    </div>
                    <span>+2 Credits</span>
                  </div>
                ))
              )}
            </div>

          </section>

        )}

        <footer>
          © 2026 Study With Me • Learn Together, Grow Together
        </footer>

      </main>

    </div>

  );

}

// ----------------------------------
// POMODORO STUDY ROOM
// ----------------------------------

function PomodoroStudyRoom({ profileName }) {
  const MODES = {
    focus: { label: "Focus Time", seconds: 25 * 60, icon: Flame },
    short: { label: "Short Break", seconds: 5 * 60, icon: Coffee },
    long: { label: "Long Break", seconds: 15 * 60, icon: Coffee }
  };

  const [mode, setMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.seconds);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(() =>
    readStorage("pomodoroCompletedSessions", 0)
  );
  const [totalFocusMinutes, setTotalFocusMinutes] = useState(() =>
    readStorage("pomodoroTotalFocusMinutes", 0)
  );
  const [status, setStatus] = useState("Ready when you are. Start a focus session!");

  useEffect(() => {
    localStorage.setItem(
      "pomodoroCompletedSessions",
      JSON.stringify(completedSessions)
    );
    localStorage.setItem(
      "pomodoroTotalFocusMinutes",
      JSON.stringify(totalFocusMinutes)
    );
  }, [completedSessions, totalFocusMinutes]);

  useEffect(() => {
    if (!isRunning) return undefined;

    const intervalId = window.setInterval(() => {
      setSecondsLeft((currentSeconds) => {
        if (currentSeconds <= 1) {
          window.clearInterval(intervalId);
          setIsRunning(false);

          if (mode === "focus") {
            setCompletedSessions((previous) => previous + 1);
            setTotalFocusMinutes((previous) => previous + 25);
            setStatus("Focus session complete! Great work. Take a break.");
          } else {
            setStatus("Break complete! You're ready for another focus session.");
          }

          return 0;
        }

        return currentSeconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning, mode]);

  const changeMode = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(MODES[newMode].seconds);
    setStatus(
      newMode === "focus"
        ? "Ready when you are. Start a focus session!"
        : "Take a breath and enjoy your break."
    );
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(MODES[mode].seconds);
    setStatus("Timer reset. Ready when you are!");
  };

  const toggleTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(MODES[mode].seconds);
      setStatus("New session started. Stay focused!");
      setIsRunning(true);
      return;
    }

    setIsRunning((previous) => !previous);
    setStatus(isRunning ? "Timer paused." : "You're doing great. Keep going!");
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const totalSeconds = MODES[mode].seconds;
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;
  const ModeIcon = MODES[mode].icon;
  const milestoneProgress = Math.min((completedSessions / 4) * 100, 100);

  const activeStudents = [
    { name: profileName || "You", subject: "Your study session", time: "Studying now", you: true },
    { name: "Rahul Sharma", subject: "Database Management", time: "18 min focused" },
    { name: "Priya Patel", subject: "Operating Systems", time: "12 min focused" },
    { name: "Aman Verma", subject: "Java Programming", time: "9 min focused" }
  ];

  return (
    <section className="section pomodoro-page">
      <div className="pomodoro-heading">
        <div>
          <span className="pomodoro-eyebrow">FOCUS TOGETHER</span>
          <h2>Pomodoro Study Room 🍅</h2>
          <p>Work in focused intervals, take breaks and make progress together.</p>
        </div>
        <div className="live-pill">
          <span className="live-dot" />
          Study community
        </div>
      </div>

      <div className="pomodoro-layout">
        <div className="pomodoro-main-card">
          <div className="pomodoro-mode-tabs">
            {Object.entries(MODES).map(([key, item]) => (
              <button
                type="button"
                key={key}
                className={mode === key ? "mode-tab active" : "mode-tab"}
                onClick={() => changeMode(key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className={`timer-face ${mode}`}>
            <div className="timer-icon">
              <ModeIcon size={25} />
            </div>
            <div className="timer-label">{MODES[mode].label}</div>
            <div className="timer-digits">{minutes}:{seconds}</div>
            <div className="timer-subtitle">
              {isRunning ? "Stay focused. You've got this!" : "One task at a time."}
            </div>
            <div className="timer-progress-track">
              <div
                className="timer-progress-fill"
                style={{ width: `${Math.max(0, Math.min(progress, 100))}%` }}
              />
            </div>
          </div>

          <div className="timer-controls">
            <button
              type="button"
              className="timer-primary-btn"
              onClick={toggleTimer}
            >
              {isRunning ? <Pause size={19} /> : <Play size={19} />}
              {isRunning ? "Pause" : secondsLeft === 0 ? "Start Again" : "Start"}
            </button>

            <button
              type="button"
              className="timer-reset-btn"
              onClick={resetTimer}
              title="Reset timer"
            >
              <RotateCcw size={18} />
              Reset
            </button>
          </div>

          <p className="timer-status" aria-live="polite">{status}</p>
          <p className="timer-tip">
            Tip: Choose one small task before starting your 25-minute focus session.
          </p>
        </div>

        <div className="pomodoro-side">
          <div className="study-stat-card">
            <div className="study-stat-icon"><CheckCircle2 size={21} /></div>
            <span>Focus sessions completed</span>
            <strong>{completedSessions}</strong>
            <small>Saved on this browser</small>
          </div>

          <div className="study-stat-card">
            <div className="study-stat-icon"><Timer size={21} /></div>
            <span>Total focus time</span>
            <strong>{totalFocusMinutes} <small>min</small></strong>
            <small>Based on completed 25-minute sessions</small>
          </div>

          <div className="milestone-card">
            <div className="milestone-title">
              <strong>4-session milestone</strong>
              <span>{Math.min(completedSessions, 4)}/4</span>
            </div>
            <div className="milestone-track">
              <div
                className="milestone-fill"
                style={{ width: `${milestoneProgress}%` }}
              />
            </div>
            <p>
              {completedSessions >= 4
                ? "Milestone reached! Amazing consistency."
                : `${4 - completedSessions} more completed focus session(s) to reach this milestone.`}
            </p>
          </div>
        </div>
      </div>

      <div className="active-study-card">
        <div className="active-study-heading">
          <div>
            <h3><Users size={20} /> Study Together</h3>
            <p>Example participants in the study room</p>
          </div>
          <span className="participant-count">4 participants</span>
        </div>

        <div className="participant-grid">
          {activeStudents.map((student, index) => (
            <div className="participant-item" key={`${student.name}-${index}`}>
              <div className={`participant-avatar ${student.you ? "you" : ""}`}>
                {student.name.charAt(0).toUpperCase()}
              </div>
              <div className="participant-info">
                <strong>
                  {student.name}
                  {student.you && <span className="you-label">YOU</span>}
                </strong>
                <span>{student.subject}</span>
                <small>
                  <span className="participant-live-dot" />
                  {student.time}
                </small>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="demo-note">
        Note: The timer and your session totals work locally. The other participants are sample demo data;
        real-time shared study sessions require a backend and live connection.
      </p>
    </section>
  );
}

// ----------------------------------
// RESOURCE CARD COMPONENT
// ----------------------------------

function ResourceCard({ resource, onDownload }) {

  return (

    <div className="resource-card">

      <div className="file-icon">

        <FileText size={29} />

      </div>

      <span className="file-type">
        {resource.type}
      </span>

      <h3>{resource.title}</h3>

      <p>{resource.subject}</p>

      <small>
        Shared by {resource.author}
      </small>

      <div className="resource-footer">

        <span>

          <Coins size={16} />

          {resource.credits} Credits

        </span>

        <button
          className="download-btn"
          onClick={() => onDownload(resource)}
        >

          <Download size={15} />

          Download

        </button>

      </div>

    </div>

  );

}

// ----------------------------------
// CHAT ROOM COMPONENT
// ----------------------------------

function ChatRoom() {

  const [messages, setMessages] = useState([

    {
      name: "Rahul",
      text: "Hey everyone! Anyone studying DBMS?"
    },

    {
      name: "Priya",
      text: "Yes! Let's prepare together."
    }

  ]);

  const [message, setMessage] = useState("");

  const send = (e) => {

    e.preventDefault();

    if (!message.trim()) return;

    setMessages(previous => [

      ...previous,

      {
        name: "You",
        text: message.trim()
      }

    ]);

    setMessage("");

  };

  return (

    <section className="section">

      <h2>Community Chat 💬</h2>

      <p>Talk, share ideas and learn together.</p>

      <div className="chat-box">

        <div className="chat-messages">

          {messages.map((m, index) => (

            <div
              className="chat-message"
              key={index}
            >

              <b>{m.name}</b>

              <p>{m.text}</p>

            </div>

          ))}

        </div>

        <form
          className="chat-input"
          onSubmit={send}
        >

          <input
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Write a message..."
          />

          <button type="submit">
            Send
          </button>

        </form>

      </div>

    </section>

  );

}

export default App;
