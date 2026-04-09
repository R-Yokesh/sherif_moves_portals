import React from 'react'
import NewHeroSection from '../../components/HomepageComp/NewHeroSection'
import AboutMaster from '../../components/HomepageComp/AboutMaster'
import ReachOut from '../../commonComponents/ReachOut/ReachOut'
import SherifMovesExperience from '../../components/HomepageComp/SherifMovesExperience'
import LearnWithSM from '../../components/HomepageComp/LearnWithSM'

const HomePage = () => {
  return (
    <div>
        <NewHeroSection />
        <AboutMaster />
        <SherifMovesExperience />
        <LearnWithSM />
        <ReachOut />
    </div>
  )
}

export default HomePage