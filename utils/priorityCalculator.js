/**
 * Calculates a dynamic priority score for a task.
 * Factors:
 * - Due date proximity (closer = higher)
 * - Status (closer to done = lower, unless overdue)
 * - Number of dependencies blocking this task
 * - Manual override? Not included (simple)
 */
const priorityCalculator = (task) => {
  let score = 0;

  // Due date factor (0 to 50)
  if (task.dueDate) {
    const now = new Date();
    const due = new Date(task.dueDate);
    const diffTime = due.getTime() - now.getTime();
    const daysLeft = diffTime / (1000 * 3600 * 24);

    if (daysLeft < 0) {
      // Overdue: max points
      score += 50;
    } else if (daysLeft <= 1) {
      score += 45;
    } else if (daysLeft <= 3) {
      score += 35;
    } else if (daysLeft <= 7) {
      score += 20;
    } else {
      score += Math.max(0, 15 - daysLeft); // decay
    }
  } else {
    // No due date: neutral
    score += 5;
  }

  // Status factor (0-20)
  const statusMap = {
    backlog: 5,
    todo: 10,
    in_progress: 15,
    review: 5,
    done: 0,
  };
  score += statusMap[task.status] || 0;

  // Dependency factor: tasks that block others get higher priority
  // We count how many tasks have this task as a dependency (blocking)
  // For this, we need count of Tasks where dependencies includes this task._id.
  // This is dynamic and requires query. Instead, in pre-save we can use static method.
  // Here we can cheat: the caller can pass dependencyCount. We'll modify hook.
  // We'll simply add points if dependencies array exists but we can't know backward ref.
  // For simplicity, we'll not calculate blocking factor here; can be adjusted in taskService.

  // Complexity or tags? Not.

  return Math.min(score, 100);
};

module.exports = priorityCalculator;