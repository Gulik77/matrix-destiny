import paypal from "@paypal/checkout-server-sdk";

const env =
  process.env.PAYPAL_ENV === "live"
    ? new paypal.core.LiveEnvironment(
        process.env.PAYPAL_CLIENT_ID as string,
        process.env.PAYPAL_CLIENT_SECRET as string
      )
    : new paypal.core.SandboxEnvironment(
        process.env.PAYPAL_CLIENT_ID as string,
        process.env.PAYPAL_CLIENT_SECRET as string
      );

export const paypalClient = new paypal.core.PayPalHttpClient(env);

export const createSubscriptionRequest = (planId: string, userId: string) => {
  const request = new paypal.subscriptions.SubscriptionsCreateRequest();
  request.requestBody({
    plan_id: planId,
    custom_id: userId,
    application_context: {
      brand_name: "Матрица судьбы",
      user_action: "SUBSCRIBE_NOW",
      return_url: process.env.PAYPAL_RETURN_URL,
      cancel_url: process.env.PAYPAL_CANCEL_URL,
    },
  });
  return request;
};

export const getSubscriptionRequest = (subscriptionId: string) =>
  new paypal.subscriptions.SubscriptionsGetRequest(subscriptionId);

export const verifyWebhookRequest = (payload: {
  transmissionId: string;
  transmissionTime: string;
  certUrl: string;
  authAlgo: string;
  transmissionSig: string;
  webhookEvent: object;
}) => {
  const request = new paypal.notification.webhookEvent.VerifyWebhookSignature();
  request.requestBody({
    transmission_id: payload.transmissionId,
    transmission_time: payload.transmissionTime,
    cert_url: payload.certUrl,
    auth_algo: payload.authAlgo,
    transmission_sig: payload.transmissionSig,
    webhook_id: process.env.PAYPAL_WEBHOOK_ID,
    webhook_event: payload.webhookEvent,
  });
  return request;
};
