let data = JSON.parse(localStorage.getItem("wallet_data_v3")) || [];
function save() { localStorage.setItem("wallet_data_v3", JSON.stringify(data)); }

function render() {
  const list = document.getElementById("list");
  list.innerHTML = "";
  let lent = 0, borrow = 0;
  data.forEach((e, i) => {
    if (e.type === "lend") lent += e.amount; else borrow += e.amount;
    list.insertAdjacentHTML("beforeend", `
    <tr>
      <td>${e.person}</td>
      <td style="color:${e.type === 'lend' ? 'green' : 'red'}">${e.type}</td>
      <td>Rs ${e.amount.toLocaleString()}</td>
      <td>${e.date}</td>
      <td>
        <button class="btn print" onclick="printSlip(${i})">Print</button>
        <button class="btn ghost" onclick="edit(${i})">Edit</button>
        <button class="btn borrow" onclick="del(${i})">X</button>
      </td>
    </tr>
  `);
  });
  document.getElementById("totalLent").innerText = "Rs " + lent.toLocaleString();
  document.getElementById("totalBorrow").innerText = "Rs " + borrow.toLocaleString();
  document.getElementById("balance").innerText = "Rs " + (lent - borrow).toLocaleString();
  save();
}

document.getElementById("add").onclick = () => {
  const p = document.getElementById("person").value.trim();
  const a = Number(document.getElementById("amount").value);
  const t = document.getElementById("type").value;
  const d = document.getElementById("date").value || new Date().toISOString().split("T")[0];
  if (!p || !a) return alert("Enter name and amount.");
  data.unshift({ person: p, amount: a, type: t, date: d });
  render();
};

function del(i) { if (confirm("Delete?")) { data.splice(i, 1); render(); } }
function edit(i) {
  let e = data[i];
  let np = prompt("Edit Name", e.person); if (np) e.person = np;
  let na = prompt("Edit Amount", e.amount); if (na) e.amount = Number(na);
  render();
}

document.getElementById("search").oninput = (e) => {
  [...document.querySelectorAll("#list tr")].forEach(r => {
    r.style.display = r.textContent.toLowerCase().includes(e.target.value.toLowerCase()) ? "" : "none";
  });
};

document.getElementById("clearAll").onclick = () => { if (confirm("Clear ALL?")) { data = []; render(); } };

document.getElementById("exportCSV").onclick = () => {
  let csv = "Person,Type,Amount,Date\n";
  data.forEach(e => csv += `${e.person},${e.type},${e.amount},${e.date}\n`);
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "wallet_data.csv"; a.click();
};

document.getElementById("exportJSON").onclick = () => {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  a.download = "wallet_data.json"; a.click();
};

function printSlip(i) {
  let e = data[i];
  let win = window.open("", "_blank", "width=700,height=600");
  win.document.write(
    "<h2>Wallet & Loan Receipt</h2>" +
    "<p><b>Person:</b> " + e.person + "</p>" +
    "<p><b>Type:</b> " + e.type + "</p>" +
    "<p><b>Amount:</b> Rs " + e.amount.toLocaleString() + "</p>" +
    "<p><b>Date:</b> " + e.date + "</p>" +
    "<br><button onclick='window.print()'>Print</button>"
  );
  win.document.close();
}

render();
