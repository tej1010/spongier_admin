import { useState } from 'react'
import Tabs from './tabs';
import Contents from './contents';


const TabSection = () => {
    const [activeTab, setActiveTab] = useState('profile');

    return (
      <>
        <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
        <Contents activeTab={activeTab} setActiveTab={setActiveTab} />
      </>
    )
}

export default TabSection