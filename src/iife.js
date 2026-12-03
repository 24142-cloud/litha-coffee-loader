/** <script> build: everything on window.LithaCoffeeLoader, and <litha-coffee-loader> registered. */
import { defineCoffeeLoaderElement } from "./element.js";

export * from "./index.js";
export { LithaCoffeeLoaderElement, defineCoffeeLoaderElement } from "./element.js";

defineCoffeeLoaderElement();
