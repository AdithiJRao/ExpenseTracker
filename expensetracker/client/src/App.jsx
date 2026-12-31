import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const CATEGORIES = [
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Health",
  "Entertainment",
  "Other",
];

// Uses local time so the default date is always today in the user's timezone
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createEmptyForm() {
  return {
    title: "",
    amount: "",
    category: "Food",
    date: getTodayString(),
  };
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0);
}

function formatDisplayDate(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return dateStr;
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDisplayMonth(monthStr) {
  const [year, month] = monthStr.split("-").map(Number);
  if (!year || !month) return monthStr;
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function validateForm(form) {
  const errors = {};
  const title = form.title.trim();
  const amount = Number(form.amount);

  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > 80) {
    errors.title = "Title must be 80 characters or less.";
  }

  const roundedAmount = Number.isFinite(amount) ? Math.round(amount * 100) / 100 : NaN;
  if (form.amount === "" || !Number.isFinite(roundedAmount) || roundedAmount < 0.01) {
    errors.amount = "Enter an amount of at least 0.01.";
  } else if (roundedAmount > 10000000) {
    errors.amount = "Amount must be 10,000,000 or less.";
  }

  if (!CATEGORIES.includes(form.category)) {
    errors.category = "Choose a valid category.";
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) {
    errors.date = "Choose a valid date.";
  }

  return errors;
}

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [filteredTotal, setFilteredTotal] = useState(0);
  const [overallTotal, setOverallTotal] = useState(0);
  const [count, setCount] = useState(0);

  const [categoryFilter, setCategoryFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("");

  const [form, setForm] = useState(createEmptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const hasFilters = categoryFilter !== "All" || monthFilter !== "";

  // Auto-clear short confirmation notices
  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  async function loadExpenses(activeCategory = categoryFilter, activeMonth = monthFilter) {
    setLoading(true);
    setErrorMessage("");

    try {
      const params = new URLSearchParams();
      if (activeCategory !== "All") params.set("category", activeCategory);
      if (activeMonth) params.set("month", activeMonth);

      const query = params.toString();
      const response = await fetch(`${API_URL}/expenses${query ? `?${query}` : ""}`);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not load expenses.");
      }

      setExpenses(data.expenses || []);
      setFilteredTotal(data.total || 0);
      setOverallTotal(data.overallTotal || 0);
      setCount(data.count || 0);
    } catch (err) {
      setErrorMessage(
        err.message === "Failed to fetch"
          ? "Cannot reach the server. Check that the backend and MongoDB are running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExpenses(categoryFilter, monthFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFilter, monthFilter]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  function resetForm() {
    setForm(createEmptyForm());
    setFieldErrors({});
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    try {
      const isEditing = Boolean(editingId);
      const url = isEditing ? `${API_URL}/expenses/${editingId}` : `${API_URL}/expenses`;
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          amount: Number(form.amount),
          category: form.category,
          date: form.date,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.errors) setFieldErrors(data.errors);
        throw new Error(data.message || "Could not save expense.");
      }

      resetForm();
      setSuccessMessage(isEditing ? "Expense updated." : "Expense added.");
      await loadExpenses();
    } catch (err) {
      setErrorMessage(
        err.message === "Failed to fetch"
          ? "Cannot reach the server. Check that the backend and MongoDB are running."
          : err.message
      );
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(expense) {
    setEditingId(expense._id);
    setConfirmDeleteId(null);
    setFieldErrors({});
    setErrorMessage("");
    setForm({
      title: expense.title,
      amount: String(expense.amount),
      category: expense.category,
      date: expense.date,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    setDeletingId(id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await fetch(`${API_URL}/expenses/${id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not delete expense.");
      }

      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      setSuccessMessage("Expense deleted.");
      await loadExpenses();
    } catch (err) {
      setErrorMessage(
        err.message === "Failed to fetch"
          ? "Cannot reach the server. Check that the backend and MongoDB are running."
          : err.message
      );
    } finally {
      setDeletingId(null);
    }
  }

  function clearFilters() {
    setCategoryFilter("All");
    setMonthFilter("");
  }

  const filterSummary = [
    categoryFilter !== "All" ? categoryFilter : "All categories",
    monthFilter ? formatDisplayMonth(monthFilter) : "All months",
  ].join(" · ");

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>Expense Tracker</h1>
          <p className="subtitle">Add, filter, and manage your daily expenses in one place.</p>
        </div>
      </header>

      <section className="totals-strip" aria-label="Expense totals">
        <div className="total-item">
          <span className="total-label">{hasFilters ? "Filtered Total" : "Total Spending"}</span>
          <span className="total-value total-value--accent" id="filtered-total">
            {formatCurrency(filteredTotal)}
          </span>
          <span className="total-hint">{filterSummary}</span>
        </div>

        <div className="total-item">
          <span className="total-label">All-Time Total</span>
          <span className="total-value" id="overall-total">
            {formatCurrency(overallTotal)}
          </span>
          <span className="total-hint">Across all saved expenses</span>
        </div>

        <div className="total-item">
          <span className="total-label">Expenses Shown</span>
          <span className="total-value" id="expense-count">
            {count}
          </span>
          <span className="total-hint">{count === 1 ? "1 entry" : `${count} entries`}</span>
        </div>
      </section>

      <section className="panel" aria-labelledby="form-heading">
        <div className="panel-header">
          <h2 className="panel-title" id="form-heading">
            {editingId ? "Edit Expense" : "Add Expense"}
          </h2>
          {editingId && <span className="editing-note">Editing existing entry</span>}
        </div>

        {successMessage && (
          <div className="banner banner-success" role="status">
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="banner banner-error" role="alert">
            <span>{errorMessage}</span>
            <button
              type="button"
              id="retry-load-btn"
              className="btn btn-secondary btn-sm"
              onClick={() => loadExpenses()}
            >
              Retry
            </button>
          </div>
        )}

        <form className="expense-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="expense-title">Title</label>
            <input
              id="expense-title"
              name="title"
              type="text"
              maxLength={80}
              placeholder="e.g. Groceries"
              value={form.title}
              onChange={handleChange}
              className={fieldErrors.title ? "input-error" : ""}
              aria-invalid={Boolean(fieldErrors.title)}
            />
            {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
          </div>

          <div className="field">
            <label htmlFor="expense-amount">Amount (₹)</label>
            <input
              id="expense-amount"
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={handleChange}
              className={fieldErrors.amount ? "input-error" : ""}
              aria-invalid={Boolean(fieldErrors.amount)}
            />
            {fieldErrors.amount && <span className="field-error">{fieldErrors.amount}</span>}
          </div>

          <div className="field">
            <label htmlFor="expense-category">Category</label>
            <select
              id="expense-category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className={fieldErrors.category ? "input-error" : ""}
              aria-invalid={Boolean(fieldErrors.category)}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {fieldErrors.category && <span className="field-error">{fieldErrors.category}</span>}
          </div>

          <div className="field">
            <label htmlFor="expense-date">Date</label>
            <input
              id="expense-date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              className={fieldErrors.date ? "input-error" : ""}
              aria-invalid={Boolean(fieldErrors.date)}
            />
            {fieldErrors.date && <span className="field-error">{fieldErrors.date}</span>}
          </div>

          <div className="form-actions">
            <button type="submit" id="submit-expense-btn" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Save Changes" : "Add Expense"}
            </button>
            {editingId && (
              <button
                type="button"
                id="cancel-edit-btn"
                className="btn btn-secondary"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel" aria-labelledby="list-heading">
        <div className="panel-header">
          <h2 className="panel-title" id="list-heading">
            Expenses
          </h2>

          <div className="filters">
            <div className="filter-control">
              <label htmlFor="filter-category">Category</label>
              <select
                id="filter-category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-control">
              <label htmlFor="filter-month">Month</label>
              <input
                id="filter-month"
                type="month"
                value={monthFilter}
                onChange={(event) => setMonthFilter(event.target.value)}
              />
            </div>

            {hasFilters && (
              <button
                type="button"
                id="clear-filters-btn"
                className="btn btn-ghost btn-sm"
                onClick={clearFilters}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="state-message">Loading expenses...</div>
        ) : expenses.length === 0 ? (
          <div className="state-message">
            <strong>{hasFilters ? "No matching expenses" : "No expenses yet"}</strong>
            <span>
              {hasFilters
                ? "Try choosing another category or month, or clear the filters."
                : "Use the form above to add your first expense."}
            </span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="expense-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th style={{ textAlign: "right" }}>Amount</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr
                    key={expense._id}
                    className={editingId === expense._id ? "is-editing" : ""}
                  >
                    <td className="col-date">{formatDisplayDate(expense.date)}</td>
                    <td className="col-title">{expense.title}</td>
                    <td className="col-category">
                      <span className="category-tag" data-category={expense.category}>
                        {expense.category}
                      </span>
                    </td>
                    <td className="col-amount">{formatCurrency(expense.amount)}</td>
                    <td className="col-actions">
                      <div className="row-actions">
                        {confirmDeleteId === expense._id ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(expense._id)}
                              disabled={deletingId === expense._id}
                            >
                              {deletingId === expense._id ? "Deleting..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={deletingId === expense._id}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => handleEdit(expense)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-ghost btn-sm"
                              onClick={() => setConfirmDeleteId(expense._id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
