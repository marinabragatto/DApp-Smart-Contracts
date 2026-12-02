const { ethers } = require("hardhat");
const path = require("path");

// import { BrowserProvider, parseUnits } from "ethers";




async function main() {

    const provider = ethers.provider;

    // This is just a convenience check
    if (network.name === "hardhat") {
        console.warn(
        "You are trying to deploy a contract to the Hardhat Network, which" +
            "gets automatically created and destroyed every time. Use the Hardhat" +
            " option '--network localhost'"
        );
    }

    // ethers is available in the global scope
    const [deployer] = await ethers.getSigners();
    const deployer_adress =  await deployer.getAddress()
    console.log(
        "Deploying the contracts with the account:",
        deployer_adress
    );

    // console.log("Account balance:", (await provider.getBalance(deployer_adress)).toString());
    

    const ProjetoLeiFactory = await ethers.getContractFactory("ProjetoLeiFactory");
    const projetoLeiFactoryToken = await ProjetoLeiFactory.deploy();
    await projetoLeiFactoryToken.waitForDeployment();

    console.log("Token address:", await projetoLeiFactoryToken.getAddress());

    // We also save the contract's artifacts and address in the frontend directory
    saveFrontendFiles(projetoLeiFactoryToken);
}

async function saveFrontendFiles(token) {
  const fs = require("fs");
  const contractsDir = path.join(__dirname, "..", "..", "frontend", "src", "contracts");

  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir);
  }

  fs.writeFileSync(
    path.join(contractsDir, "contract-address.json"),
    JSON.stringify({ Token: await token.getAddress() }, undefined, 2)
  );

  const TokenArtifact = artifacts.readArtifactSync("ProjetoLeiFactoryToken");

  fs.writeFileSync(
    path.join(contractsDir, "Token.json"),
    JSON.stringify(TokenArtifact, null, 2)
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });