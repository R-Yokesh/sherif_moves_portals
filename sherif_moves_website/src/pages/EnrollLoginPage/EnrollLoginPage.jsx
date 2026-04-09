import React from 'react'
import StudentLoginHero from '../../components/EnrollLoginComp/StudentLoginHero'
import ExistingStudentLogin from '../../components/EnrollLoginComp/ExistingStudentLogin'

const EnrollLoginPage = () => {
  return (
    <div>
        <StudentLoginHero />
        <ExistingStudentLogin />
    </div>
  )
}

export default EnrollLoginPage