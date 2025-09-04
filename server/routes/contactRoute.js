import { Router } from "express";
import adminAuth from "../middleware/adminAuth.js";
import userAuth from "../middleware/userAuth.js";
import {
  createContact,
  getAllContacts,
  getContactById,
  updateContactStatus,
  deleteContact,
  getUserContacts,
  sendContactReply, // new
} from "../controllers/contactController.js";

const router = Router();
const routeValue = "/api/contact/";

router.post(`${routeValue}create`, userAuth, createContact);
router.get(`${routeValue}list`, adminAuth, getAllContacts);
router.get(`${routeValue}admin/:id`, adminAuth, getContactById);
router.put(`${routeValue}admin/:id/status`, adminAuth, updateContactStatus);
router.delete(`${routeValue}admin/:id`, adminAuth, deleteContact);
router.get(`${routeValue}my-messages`, userAuth, getUserContacts);

// NEW
// Add the new route for sending replies
router.post(`${routeValue}/admin/:id/reply`, adminAuth, sendContactReply);

export default router;
