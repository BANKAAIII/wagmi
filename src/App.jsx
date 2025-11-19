
import './App.css';

import { http , createConfig ,useConnect, useAccount, useBalance , useSendTransaction} from "wagmi";
import { base , mainnet  } from "viem/chains";
import { injected , metaMask ,safe  } from "wagmi/connectors";
import { QueryClientProvider , QueryClient } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { parseEther } from 'viem';


const queryClient = new QueryClient();



export const config = createConfig({
    // eth: mainner , coinbase: base
    chains : [ mainnet ],
    connectors:[
        injected(),
        metaMask(),
        safe()
    ],
    transports: {
        [mainnet.id] : http(),
        
    }
});

function App() {  

  return (
    <WagmiProvider config={config}>
    <QueryClientProvider client={queryClient}>
      <EthSend/>
      <WalletConnector/>
      <MyAddress/>
    </QueryClientProvider>
    </WagmiProvider>
  )
}

function WalletConnector(){
  const {connectors , connect} = useConnect()
  return connectors.map( (connector)=> (
    <button key={connector.uid} onClick={ ()=> connect({connector}) }>
     {connector.name}
    </button>
  ) )
}

function EthSend(){
  const {address} = useAccount();
  const {data:hash , sendTransaction} = useSendTransaction ();
  function sendEth(){
      sendTransaction({
    to : document.getElementById("ethAddress").value,
    value :parseEther("0.001")
  })
  } 
  return(
    <div>
        <input 
        id="ethAddress"
        type="text"
        placeholder="Eth Address"></input>
        <button onClick={sendEth}>Send Eth</button>
      </div>
  )
}

function MyAddress(){
  const {address} = useAccount();
  const {data} = useBalance({ address})

  return <div>
    <div>address   :{address}</div><br/>
    <div>balance :{data?.formatted}</div>
  </div>
}

export default App;
 