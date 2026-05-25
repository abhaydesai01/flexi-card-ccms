import server from "../../dist/server/index.js";

export default async (request, context) => {
  return server.fetch(request, context?.env, context);
};
