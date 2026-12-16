import { total } from "../../pricing/dist/index.js";
export const receipt = () => "Due: " + total(2.25, 2);
