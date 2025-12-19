// REGISTER
document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    Roll_no: Roll_no.value,
    name: document.getElementById("name").value,
    email: email.value,
    password: password.value,
    Tamil: Tamil.value,
    English: English.value,
    Maths: Maths.value,
    Science: Science.value,
    Socialscience: Socialscience.value
  };

  const res = await fetch("/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  const result = await res.json();
  alert(result.message || result.error);
});

// LOGIN
document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const res = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      Roll_no: loginRoll.value,
      password: loginPassword.value
    })
  });

  const data = await res.json();

  if (data.token) {
    localStorage.setItem("token", data.token);
    window.location.href = "profile.html";
  } else {
    alert(data.message);
  }
});

// PROFILE (ONLY ON profile.html)
async function loadProfile() {
  if (!location.pathname.includes("profile.html")) return;

  const token = localStorage.getItem("token");
  if (!token) {
    alert("Please login first");
    location.href = "login.html";
    return;
  }

  const res = await fetch("/profile", {
    headers: { Authorization: "Bearer " + token }
  });

  if (!res.ok) {
    localStorage.removeItem("token");
    alert("Session expired");
    location.href = "login.html";
    return;
  }

  const d = await res.json();

  studentName.innerText = d.name;
  studentRoll.innerText = d.Roll_no;

  const t = Number(d.Tamil), e = Number(d.English), m = Number(d.Maths),
        s = Number(d.Science), so = Number(d.Socialscience);

  Tamil.innerText = t;
  English.innerText = e;
  Maths.innerText = m;
  Science.innerText = s;
  Socialscience.innerText = so;

  const total = t + e + m + s + so;
  const avg = total / 5;

  document.getElementById("total").innerText = total;
  document.getElementById("average").innerText = avg.toFixed(2);

  let grade = "F", status = "FAIL";
  if (avg >= 90) grade = "A+";
  else if (avg >= 75) grade = "A";
  else if (avg >= 60) grade = "B";
  else if (avg >= 50) grade = "C";

  if (avg >= 50) status = "PASS";

  document.getElementById("grade").innerText = grade;
  document.getElementById("status").innerText = status;
}

function logout() {
  localStorage.removeItem("token");
}

loadProfile();
