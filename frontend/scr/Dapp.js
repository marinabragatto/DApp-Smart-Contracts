

const HARDHAT_NETWORK_ID = "31337"


export class Dapp extends React.Component{
    constructor(props){
        super(props);
        
        this.state = {
            tokenData: undefined,
            address: undefined,
            tokenData: undefined
        };
    }


    async _connect_metamask(){
        const [currentAddress] = await window.ethereum.request({})
    }
}let signer = null;

let provider;
if (window.ethereum == null) {

    // If MetaMask is not installed, we use the default provider,
    // which is backed by a variety of third-party services (such
    // as INFURA). They do not have private keys installed,
    // so they only have read-only access
    console.log("MetaMask not installed; using read-only defaults")
    provider = ethers.getDefaultProvider()

} else {

    // Connect to the MetaMask EIP-1193 object. This is a standard
    // protocol that allows Ethers access to make all read-only
    // requests through MetaMask.
    provider = new ethers.BrowserProvider(window.ethereum)

    // It also provides an opportunity to request access to write
    // operations, which will be performed by the private key
    // that MetaMask manages for the user.
    signer = await provider.getSigner();
}
