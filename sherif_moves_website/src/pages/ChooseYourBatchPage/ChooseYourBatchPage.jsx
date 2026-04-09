import React from 'react'
import BatchHeroSection from '../../components/ChooseYourBatchComp/BatchHeroSection'
import BatchListing from '../../components/ChooseYourBatchComp/BatchListing'
import ContactForm from '../../components/ContactusComp/ContactForm'

const ChooseYourBatchPage = () => {
  return (
    <div>
        <BatchHeroSection />
        <BatchListing />
        <ContactForm />
    </div>
  )
}

export default ChooseYourBatchPage