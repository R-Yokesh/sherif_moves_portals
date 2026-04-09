import React from 'react'
import OfflineBatches from '../../components/ChooseYourBatchComp/OfflineBatches'
import BatchHeroSection from '../../components/ChooseYourBatchComp/BatchHeroSection'
import ContactForm from '../../components/ContactusComp/ContactForm'

const OfflineBatchesPage = () => {
  return (
    <div>
        <BatchHeroSection />
        <OfflineBatches />
        <ContactForm />
        
    </div>
  )
}

export default OfflineBatchesPage