/**
 * @typedef {object} Account
 * @property {string} owner - Owner
 * @property {string} owner.name - Name of the owner
 */

/**
 * @param {string} user - User
 * @param {string} user.name - Name of the user
 */
function greet(user) {
  console.log(user.name);
}
