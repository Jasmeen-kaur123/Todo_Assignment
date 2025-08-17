const form = document.getElementById("task-form");
const todo_container = document.getElementById("todos");
const taskInput = document.getElementById("task-input"); // <-- add id in HTML <input>
const filtercontainer = document.getElementById("filters");
const clearCompletedBtn = document.getElementById("clear-completed"); // <-- match HTML id

// Render Todos
function renderTodo(todos){
  todo_container.innerHTML = "";
  for (let todo of todos){
    const div = document.createElement("div");
    div.style.display = "flex";
    div.style.justifyContent = "space-between";
    div.style.width = "90%";
    div.innerHTML = `<h4>${todo.task}</h4> <div id=${todo._id}>
      <button id="update">${todo.status ? "Undo" : "Complete"}</button>
      <button id="delete">Delete</button>
    </div>`;
    todo_container.prepend(div);
  }
}

// Update Todo
async function updateTodo(id){
  await axios.put(`http://localhost:4000/todo/update/${id}`);
  getAllTodo();
}

// Delete Todo
async function deleteTodo(id){
  await axios.delete(`http://localhost:4000/todo/delete/${id}`);
  getAllTodo();
}

// Click listeners for update/delete
todo_container.addEventListener("click",async (e)=>{
  const btnId = e.target.id;
  const todoId = e.target.parentElement.id;
  if(btnId=="update") updateTodo(todoId);
  if(btnId=="delete") deleteTodo(todoId);
});

// Add Todo
form.addEventListener("submit",async (e)=>{
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return; // ignore empty input
  await axios.post("http://localhost:4000/todo/create",{task:text});
  taskInput.value = "";
  getAllTodo();
});

// Get all Todos
async function getAllTodo(){
  let res = await axios.get("http://localhost:4000/todo/all");
  renderTodo(res.data.todos);
}
getAllTodo();

// Filter Todos
async function filterTodo(filter){
  const res = await axios.get("http://localhost:4000/todo/filter",{ params:{ filter } });
  renderTodo(res.data.todos);
}

// Filter buttons
filtercontainer.addEventListener("click",(e)=>{
  const btnId = e.target.id;
  const filterBtns = filtercontainer.children;
  if(btnId=="all"){
    filterTodo("all");
    e.target.className = "active";
    filterBtns[1].className = "";
    filterBtns[2].className = "";
  }else if(btnId=="active"){
    filterTodo("active");
    e.target.className = "active";
    filterBtns[0].className = "";
    filterBtns[2].className = "";
  }else if(btnId=="completed"){
    filterTodo("completed");
    e.target.className = "active";
    filterBtns[0].className = "";
    filterBtns[1].className = "";
  }
});

// Clear Completed Todos
clearCompletedBtn.addEventListener("click", async () => {
  try {
    await axios.delete("http://localhost:4000/todo/clear");
    getAllTodo();
  } catch (error) {
    console.error("Error clearing completed todos:", error);
  }
});
