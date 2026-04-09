import React from 'react'
import CourseHeroSection from '../../components/CourseCatalogComp/CourseHeroSection'
import OnlineOfflineCourses from '../../components/CourseCatalogComp/OnlineOfflineCourses'
import ReachOut from '../../commonComponents/ReachOut/ReachOut'
import Community from '../../components/CourseCatalogComp/Community'
import MasterCourse from '../../components/CourseCatalogComp/MasterCourse'

const CourseCatalogPage = () => {
  return (
    <div>
        <CourseHeroSection />
        <OnlineOfflineCourses />
        <MasterCourse />
        <Community />
        <ReachOut />
    </div>
  )
}

export default CourseCatalogPage