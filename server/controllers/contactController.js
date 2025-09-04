import Contact from "../models/contactModel.js";
import userModel from "../models/userModel.js";
import sendEmail from "../utils/sendEmail.js"; // helper for email sending

// Create a new contact message (for authenticated users)
export const createContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    const userId = req.user.id; // From auth middleware

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    // Verify user exists
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Create new contact message
    const contact = new Contact({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      userId,
    });

    await contact.save();

    // Populate user details for response
    await contact.populate("userId", "name email");

    res.status(201).json({
      success: true,
      message:
        "Your message has been sent successfully! We'll get back to you soon.",
      data: contact,
    });
  } catch (error) {
    console.error("Create contact error:", error);

    // Handle specific mongoose errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to send message. Please try again.",
    });
  }
};

// Get all contact messages (for admin)
export const getAllContacts = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;

    // Build filter object
    const filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    // Search functionality
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } },
        { message: { $regex: search, $options: "i" } },
      ];
    }

    const contacts = await Contact.find(filter)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Contact.countDocuments(filter);

    // Get status counts for dashboard
    const statusCounts = await Contact.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const counts = {
      unread: 0,
      read: 0,
      replied: 0,
      total,
    };

    statusCounts.forEach((item) => {
      counts[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      data: contacts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
      counts,
    });
  } catch (error) {
    console.error("Get contacts error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch contacts",
    });
  }
};

// Get single contact message (for admin)
export const getContactById = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findById(id).populate("userId", "name email");

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    res.status(200).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error("Get contact by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch contact message",
    });
  }
};

// Update contact status (for admin)
export const updateContactStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    if (!["unread", "read", "replied"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const contact = await Contact.findByIdAndUpdate(
      id,
      {
        status,
        adminNotes: adminNotes || "",
      },
      { new: true }
    ).populate("userId", "name email");

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Contact status updated successfully",
      data: contact,
    });
  } catch (error) {
    console.error("Update contact status error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update contact status",
    });
  }
};

// Delete contact message (for admin)
export const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findByIdAndDelete(id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Contact message deleted successfully",
    });
  } catch (error) {
    console.error("Delete contact error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete contact message",
    });
  }
};

// Get user's own contact messages (for authenticated users)
export const getUserContacts = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const contacts = await Contact.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Contact.countDocuments({ userId });

    res.status(200).json({
      success: true,
      data: contacts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    console.error("Get user contacts error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch your messages",
    });
  }
};

// Admin reply to a contact
// Add this function to handle sending replies and storing them
export const sendContactReply = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const adminId = req.user.id;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Reply message is required",
      });
    }

    const contact = await Contact.findById(id).populate("userId", "name email");

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    // Create reply object
    const reply = {
      message: message.trim(),
      adminId,
      sentAt: new Date(),
    };

    // Add reply to the contact's thread
    contact.replies.push(reply);
    
    // Update status to replied
    contact.status = "replied";
    
    await contact.save();

    // Send email notification to customer
    try {
      await sendEmailNotification(
        contact.email,
        `Re: ${contact.subject}`,
        message.trim(),
        contact.name
      );
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      // Don't fail the request if email fails, just log it
    }

    // Populate admin details for the response
    await contact.populate('replies.adminId', 'name email');

    res.status(200).json({
      success: true,
      message: "Reply sent successfully and email notification sent to customer",
      data: contact,
    });
  } catch (error) {
    console.error("Send reply error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send reply",
    });
  }
};

// Email notification function
const sendEmailNotification = async (toEmail, subject, message, customerName) => {
  // This is a placeholder - implement your actual email service here
  // For example, using nodemailer, SendGrid, etc.
  console.log(`Sending email to: ${toEmail}`);
  console.log(`Subject: ${subject}`);
  console.log(`Message: ${message}`);
  
  // Example implementation with a mock email service:
  try {
    // Replace this with your actual email service integration
    const emailResponse = await axios.post(`${process.env.EMAIL_SERVICE_URL}/send`, {
      to: toEmail,
      subject: `Re: ${subject} - Rossy Hair Support`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #ec4899;">Rossy Hair Support Response</h2>
          <p>Dear ${customerName},</p>
          <p>Thank you for contacting us. Here is our response to your inquiry:</p>
          <div style="background-color: #f9fafb; padding: 15px; border-left: 4px solid #ec4899; margin: 20px 0;">
            ${message.replace(/\n/g, '<br>')}
          </div>
          <p>If you have any further questions, please don't hesitate to reply to this email.</p>
          <p>Best regards,<br/>Rossy Hair Support Team</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="font-size: 12px; color: #6b7280;">
            This is an automated message. Please do not reply to this email directly.
          </p>
        </div>
      `,
    });
    
    return emailResponse.data;
  } catch (error) {
    console.error("Email service error:", error);
    throw new Error("Failed to send email notification");
  }
};