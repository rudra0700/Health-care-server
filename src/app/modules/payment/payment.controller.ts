import { Request, Response } from "express";
import catchAsync from "../../shared/catchAsync";
import { stripe } from "../../helper/stripe";
import { PaymentService } from "./payment.services";
import sendResponse from "../../shared/sendResponse";


const handleStripeWebhookEvent = catchAsync(async (req: Request, res: Response) => {
     console.log("🔥 Webhook endpoint hit"); 
    const sig = req.headers["stripe-signature"] as string;
    const webhookSecret = "whsec_f1b95a76a1dac8d35e946815cab3537ad67e37a37e5d0760d481b4da6c315266"

    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
        console.error("⚠️ Webhook signature verification failed:", err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }
    const result = await PaymentService.handleStripeWebhookEvent(event);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Webhook req send successfully',
        data: result,
    });
});

export const PaymentController = {
    handleStripeWebhookEvent
}