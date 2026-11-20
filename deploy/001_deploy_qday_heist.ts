import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async ({ deploy, namedAccounts }) => {
    const { deployer } = namedAccounts;

    const arena = await deploy("QDayHeistArena", {
      account: deployer,
      artifact: artifacts.QDayHeistArena,
      args: [],
    });

    console.log("QDayHeistArena deployed at:", arena.address);
  },
  { tags: ["QDayHeist", "all"] },
);
