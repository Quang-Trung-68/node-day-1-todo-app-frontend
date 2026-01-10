import { useEffect, useState } from "react";
import { api } from "./api";
import "./App.css";

function App() {
  // Test CORS

  const callApiF8 = async () => {
    const urlF8 =
      "/bypass-cors?url=https://api-gateway.fullstack.edu.vn/api/analytics";
    try {
      const { data } = await api.get(urlF8);
      console.log(data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    callApiF8();
  }, []);

  // Main app

  const [todos, setTodos] = useState([]);

  const fetchTodos = async () => {
    try {
      const result = await api.get("/api/tasks");
      setTodos(result.data);
    } catch (error) {
      console.log(error);
    }
  };

  // SET VALUES
  useEffect(() => {
    fetchTodos();
  }, []);

  const [inputValue, setInputValue] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");

  // CREATE - Thêm todo mới
  const handleAdd = async () => {
    if (inputValue.trim() === "") return;

    const newTodo = {
      title: inputValue,
    };

    try {
      await api.post("/api/tasks", newTodo);
      await fetchTodos();
    } catch (error) {
      console.log(error);
    }

    setInputValue("");
  };

  // UPDATE - Cập nhật trạng thái hoàn thành
  const handleToggle = async (id) => {
    const taskEditing = todos.find((todo) => todo.id === id);

    const newStatus = {
      isCompleted: !taskEditing.isCompleted,
    };

    try {
      await api.put(`/api/tasks/${id}`, newStatus);
      fetchTodos();
    } catch (error) {
      console.log(error);
    }
  };

  // UPDATE - Bắt đầu chỉnh sửa
  const handleStartEdit = (todo) => {
    setEditingId(todo.id);
    setEditValue(todo.title);
  };

  // UPDATE - Lưu chỉnh sửa
  const handleSaveEdit = async (id) => {
    if (editValue.trim() === "") return;

    const newTask = {
      title: editValue,
    };

    try {
      await api.put(`/api/tasks/${id}`, newTask);
      fetchTodos();
    } catch (error) {
      console.log(error);
    }

    setEditingId(null);
    setEditValue("");
  };

  // UPDATE - Hủy chỉnh sửa
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValue("");
  };

  // DELETE - Xóa todo
  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/tasks/${id}`);
      await fetchTodos();
    } catch (error) {
      console.log(error);
    }
  };

  // Thống kê
  const totalTodos = todos.length;
  const completedTodos = todos.filter((todo) => todo.isCompleted).length;

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">📝 Quản Lý Công Việc</h1>

        <div className="stats">
          <div className="stat-item">
            <span className="stat-label">Tổng số:</span>
            <span className="stat-value">{totalTodos}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Hoàn thành:</span>
            <span className="stat-value">{completedTodos}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Còn lại:</span>
            <span className="stat-value">{totalTodos - completedTodos}</span>
          </div>
        </div>

        {/* Form thêm todo mới */}
        <div className="add-form">
          <input
            type="text"
            className="input"
            placeholder="Nhập công việc mới..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleAdd()}
          />
          <button className="btn btn-add" onClick={handleAdd}>
            Thêm
          </button>
        </div>

        {/* Danh sách todos */}
        <div className="todo-list">
          {todos.length === 0 ? (
            <div className="empty-state">
              <p>Chưa có công việc nào. Hãy thêm công việc mới!</p>
            </div>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className={`todo-item ${todo.isCompleted ? "completed" : ""}`}
              >
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={todo.isCompleted}
                  onChange={() => handleToggle(todo.id)}
                />

                {editingId === todo.id ? (
                  <input
                    type="text"
                    className="input edit-input"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" && handleSaveEdit(todo.id)
                    }
                    autoFocus
                  />
                ) : (
                  <span className="todo-title">{todo.title}</span>
                )}

                <div className="todo-actions">
                  {editingId === todo.id ? (
                    <>
                      <button
                        className="btn btn-save"
                        onClick={() => handleSaveEdit(todo.id)}
                      >
                        Lưu
                      </button>
                      <button
                        className="btn btn-cancel"
                        onClick={handleCancelEdit}
                      >
                        Hủy
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn btn-edit"
                        onClick={() => handleStartEdit(todo)}
                      >
                        Sửa
                      </button>
                      <button
                        className="btn btn-delete"
                        onClick={() => handleDelete(todo.id)}
                      >
                        Xóa
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
