
import './App.css';

import { http , createConfig ,useConnect, useAccount, useBalance , useSendTransaction, useDisconnect} from "wagmi";
import { base , mainnet  } from "viem/chains";
import { injected , metaMask ,safe  } from "wagmi/connectors";
import { QueryClientProvider , QueryClient } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { ethAddress, parseEther } from 'viem';
import { useState, useEffect } from 'react';
import { motion,AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';



const queryClient = new QueryClient();



export const config = createConfig({
    // eth: mainner , coinbase: base
    chains : [ mainnet ],
    connectors:[
        injected(),
        metaMask(),
        
    ],
    transports: {
        [mainnet.id] : http(),
        
    }
});



function App() {  

  const [wallets,setWallets] = useState([]);
  const [activeWallet, setActiveWallet] = useState({});

  console.log(wallets);

  return (
    <WagmiProvider config={config}>
    <QueryClientProvider client={queryClient}>
      <div className='flex flex-col justify-center items-center'>
        <div className='text-6xl font-sans font-bold p-3' >Wallet Connector,</div>
       <div className='text-2xl font-sans font-bold pb-15' >connect to your favourite wallets and transact</div>
      <EthSend/>
      <WalletConnector wallets={wallets} setWallets={setWallets} setActiveWallet={setActiveWallet} activeWallet={activeWallet}/>
      <MyAddress wallets={wallets} activeWallet={activeWallet} setWallets={setWallets} setActiveWallet={setActiveWallet}/> 
      </div>
    </QueryClientProvider>
    </WagmiProvider>
  )
}



function WalletConnector({wallets,setWallets,setActiveWallet,activeWallet}){
  const {connectors , connect} = useConnect()
  const { connector:activeConnector , status,address} = useAccount();
  const [currentConnector, setCurrentConnector] = useState();
  
  useEffect(()=>{
    console.log("wallets :",wallets);
    console.log("active wallet ;",activeWallet);
  },[wallets,activeWallet])

    useEffect( ()=>{
      if(activeConnector === null) return ;
      if(activeConnector === undefined) return;
      if(status !== "connected") return;

      const alreadyExists = wallets.some(w => w.name === activeConnector.name);

      if(!alreadyExists){
        setWallets(prev =>[
                      ...prev,
                      { name:activeConnector.name ,address : address }
                    ] );
        setActiveWallet({name:activeConnector.name , address:address, status :"connected" , connector:currentConnector });
      }else{
        
  
      }
    
  } , [ status,address])

  
  
  return <div className="">
   { connectors.map( (connector)=> (
  
    <button
      className=" m-4 w-30 h-15 "
      key={connector.uid} 
      onClick={ (wallet)=>{
        setCurrentConnector(connector);
        connect({connector});
        }}>
     {connector.name}
    </button>
  ) )}
  </div>
  
  
}

function EthSend(){
  const {data:hash , sendTransaction} = useSendTransaction ();
  function sendEth(){
      console.log("transaction started")
      sendTransaction({
    to : document.getElementById("ethAddress").value,
    value :parseEther("0.001")
  })
  } 
  return(
    <div className="flex flex-row items-center justify-center ">
        <input 
        className=' items-center outline-none justify-center  w-80 h-12 rounded-full bg-gray-800/30 p-6 m-6   shadow-[inset_-24px_31px_20px_-9px_rgba(255,255,255,0.05),-2px_8px_15px_0px_rgba(0,0,0,0.4)]'
        id="ethAddress"
        type="text"
        placeholder="Eth Address"></input>
       
        <button2  onClick={()=>{
          
          sendEth();         
          }}>Send</button2>
        
      </div>
  )
}



function MyAddress({ wallets, setWallets, activeWallet, setActiveWallet }) {
  const { disconnect } = useDisconnect();
  const { address ,status , connector:activeConnector} = useAccount();
  const { data } = useBalance({ address });

  return (
    <div className="w-170 bg-gray-800/20 rounded-2xl p-4">
      <div className="flex flex-row justify-center items-center mb-2">
        <div className="text-xl">Active Wallet:</div>
        <div className={`px-2 text-2xl font-bold font-sans ${activeConnector?.name==='MetaMask'? 'text-[#F75915]' : activeConnector?.name === 'Phantom'? 'text-[#AB9FF2]':'text-[#ffffff]' }`}>{activeConnector?.name || "No wallet Connected"}</div>
      </div>
      <div className="flex flex-row items-center justify-center">
        <div className="text-xl">Active Address:</div>
        <div className="px-2">{address}</div>
      </div>
      

      <br />
      <div className="font-semibold">Balance: {data?.formatted}</div>

      <div className="container flex flex-row items-start mt-5">
        <div className="text-xl font-bold">Wallets:</div>
        <div className="flex flex-col gap-1 ml-4"> 
          {wallets.map((wallet) => (
            <div
              key={wallet.address + wallet.name}
              className="flex flex-row items-center justify-between gap-2"
            >
              <div className="flex flex-col flex-wrap w-120 gap-y-1.5 bg-amber-300/20 rounded-4xl p-2">
                <div className="flex flex-row font-semibold text-xl gap-2">
                  <span>Name:</span>
                  <span>{wallet.name}</span>
                </div>
                <div className="flex flex-row font-medium text-xl gap-2">
                  <span>Address:</span>
                  <span
                    className="w-60 overflow-hidden cursor-pointer"
                    onClick={() => {
                      navigator.clipboard.writeText(wallet.address);
                      alert("Address copied!");
                    }}
                  >
                    {wallet.address}
                  </span>
                </div>
              </div>

              <div
                className="w-13 h-13 m-3 rounded-full bg-red-600/60 flex items-center justify-center cursor-pointer"
               onClick={async () => {
                          // If this wallet is active, disconnect first
                          if (activeWallet?.name === wallet.name) {
                            await disconnect({ connector: activeConnector });
                            setActiveWallet(null);
                          }
                          console.log("wallets before removing active",wallets);
                          setWallets(prev => {
  const current = Array.isArray(prev) ? prev : [];
  return current.filter(w => w.name !== wallet.name);
});

                          
                        }}
              >
                <Trash2 />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export default App;
 