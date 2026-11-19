import API from "./axios";

const unwrap = (promise) =>
  promise.then((res) => res.data).catch((err) => {
    throw err.response?.data || { message: "Something went wrong" };
  });

export const getVapidPublicKey = () => unwrap(API.get("/push/vapid-public-key"));
export const subscribePush = (subscription) => unwrap(API.post("/push/subscribe", subscription));
export const unsubscribePush = (endpoint) => unwrap(API.post("/push/unsubscribe", { endpoint }));
