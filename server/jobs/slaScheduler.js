
import { checkAndSendSLAAlerts } from "../services/slaService.js";

const FIVE_MINUTES = 5 * 60 * 1000;

let schedulerInterval = null;
let isChecking = false;

// Run the SLA check safely.
const runSLACheck = async () => {
  if (isChecking) {
    return;
  }

  isChecking = true;

  try {
    const result = await checkAndSendSLAAlerts();

    console.log(
      `[SLA Scheduler] Checked ${result.checkedTickets} tickets. ` +
      `Created ${result.notificationsCreated} notifications.`
    );
  } catch (error) {
    console.error(
      "[SLA Scheduler] Check failed:",
      error.message
    );
  } finally {
    isChecking = false;
  }
};

// Start the SLA scheduler.
const startSLAScheduler = () => {
  if (schedulerInterval) {
    console.log("[SLA Scheduler] Already running.");
    return;
  }

  console.log("[SLA Scheduler] Started. Checking every 5 minutes.");

  // Perform the first check immediately.
  runSLACheck();

  // Repeat the check every five minutes.
  schedulerInterval = setInterval(
    runSLACheck,
    FIVE_MINUTES
  );
};

export { startSLAScheduler };
