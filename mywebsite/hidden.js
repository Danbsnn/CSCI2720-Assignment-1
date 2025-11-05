const toggleButton = document.getElementById('showToggle');
const toggleSection = document.getElementById('toggleSection');

toggleButton.addEventListener('click', () => {
// Toggle visibility
const isHidden = toggleSection.style.display === 'none' || toggleSection.style.display === '';
toggleSection.style.display = isHidden ? 'block' : 'none';

// Change button text
toggleButton.textContent = isHidden ? 'Hide' : 'Show';
});

document.addEventListener("DOMContentLoaded", () => {
  const increaseBtn = document.getElementById("fontIncrease");
  const decreaseBtn = document.getElementById("fontDecrease");

  if (!increaseBtn || !decreaseBtn) return; // stop if buttons not found

  const content = document.querySelectorAll(".breadText, .breadText .eq-desc, .breadText .math-display, aside h5, aside");
  let currentSize = 16;
  const minSize = 8;
  const maxSize = 32;

  function updateFontSize(size) {
    content.forEach(el => {
      if (!el.closest("nav") && !el.closest("#toggleSection")) {
        el.style.fontSize = size + "px";
      }
    });
  }

  increaseBtn.addEventListener("click", () => {
    if (currentSize < maxSize) {
      currentSize += 1;
      updateFontSize(currentSize);
    }
  });

  decreaseBtn.addEventListener("click", () => {
    if (currentSize > minSize) {
      currentSize -= 1;
      updateFontSize(currentSize);
    }
  });

  const spotlightBtn = document.getElementById("spotlightBtn");
  const spotlightList = document.getElementById("spotlightList");

  spotlightBtn.addEventListener("click", () => {
    const userInput = prompt("Enter a spotlight for the company:");

    if (userInput && userInput.trim() !== "") {
      const li = document.createElement("li");
      li.textContent = userInput.trim();
      spotlightList.appendChild(li);
    }
    // If input is empty or canceled, do nothing
  });

const timeBtn = document.getElementById("timeBtn");
const currentTimeText = document.getElementById("currentTimeText");
const timeModal = new bootstrap.Modal(document.getElementById('timeModal'));

timeBtn.addEventListener("click", () => {
    const now = new Date();
    const timeString = now.toLocaleTimeString(); // e.g., "14:32:45"
    currentTimeText.textContent = `The current time is: ${timeString}`;

    // Show the modal
    timeModal.show();
  });
});

// Load comments when the page loads
window.addEventListener("DOMContentLoaded", loadComments);

async function loadComments() {
  const defaultComments = [
    {
      email: "svensvensson@cuhk.edu.hk",
      comment: "Planck is so cool!",
      color: "green"
    }
  ];


  try {
    const response = await fetch("comments.json");
    if (!response.ok) {
      if (response.status === 404) {
        console.warn("comments.json not found — creating a new one...");

        // Create the file with default comment
        const createResponse = await fetch("comments.json", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(defaultComments, null, 2)
        });

        if (!createResponse.ok) {
          throw new Error("Failed to create comments.json");
        }
        return;
      } else {
        throw new Error("Error loading comments.json");
      }
    }


    const comments = await response.json();

    const commentsContainer = document.querySelector("#Comments");
    commentsContainer.innerHTML = ""; // clear current comments

    comments.forEach((c, index) => {
      const newComment = document.createElement("div");
      newComment.className = "d-flex flex-wrap align-items-center mb-3";
      newComment.id = "c" + (1001 + index);
      newComment.innerHTML = `
        <div class="flex-shrink-0 me-3">
          <svg height="80" width="80" class="img-fluid">
            <circle cx="40" cy="40" r="35" fill="${c.color}"></circle>
          </svg>
        </div>
        <div class="flex-grow-1 text-break">
          <h5 class="mb-1">${c.email}</h5>
          <p class="mb-0">${c.comment}</p>
        </div>
      `;
      commentsContainer.appendChild(newComment);
    });

  } catch (error) {
    console.warn("Could not load comments:", error);
  }
}

async function processform() {
  ////////////////////////////////////////////////////////////////
  // Adds a new comment to the bottom of the comment section,    //
  // and saves it to comments.json automatically.                //
  ////////////////////////////////////////////////////////////////

  // Grab input values
  const email = document.querySelector("#new-email").value.trim();
  const commentText = document.querySelector("#new-comment").value.trim();
  const colorInput = document.querySelector('input[name="new-color"]:checked');

  // Basic validation
  if (!email || !commentText || !colorInput) {
    alert("Please fill in all fields and select a color.");
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    alert("Please enter a valid email address (e.g., name@example.com).");
    return;
  }

  const color = colorInput.value;

  // Create a new comment element
  const newComment = document.createElement("div");
  newComment.className = "d-flex flex-wrap align-items-center mb-3";
  newComment.innerHTML = `
    <div class="flex-shrink-0 me-3">
      <svg height="80" width="80" class="img-fluid">
        <circle cx="40" cy="40" r="35" fill="${color}"></circle>
      </svg>
    </div>
    <div class="flex-grow-1 text-break">
      <h5 class="mb-1">${email}</h5>
      <p class="mb-0">${commentText}</p>
    </div>
  `;

  // Add ID and append to comments section
  const commentsContainer = document.querySelector("#Comments");
  const lastComment = commentsContainer.querySelector("div[id^='c']:last-of-type");
  const lastId = lastComment ? Number(lastComment.id.substring(1)) : 1000;
  newComment.id = "c" + (lastId + 1);
  commentsContainer.appendChild(newComment);

  // Save new comment into comments.json
  try {
    // Fetch current comments from the JSON file
    const response = await fetch("comments.json");
    let comments = [];
    if (response.ok) {
      comments = await response.json();
    }

    // Add the new comment to the array
    comments.push({
      email: email,
      comment: commentText,
      color: color
    });

    // Save back to the JSON file (PUT or POST depending on your lab setup)
    const saveResponse = await fetch("comments.json", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(comments, null, 2)
    });

    if (!saveResponse.ok) {
      throw new Error("Failed to save comments to file.");
    }

    console.log("Comment saved successfully!");
  } catch (err) {
    console.error("Error saving comment:", err);
  }

  // Reset form
  document.querySelector("form").reset();
}
