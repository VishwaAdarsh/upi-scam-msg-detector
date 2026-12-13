package com.upiscamshield.app

import com.upiscamshield.app.core.LocalPreFilter
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LocalPreFilterTest {
    @Test
    fun casualChatIsIgnored() {
        assertFalse(LocalPreFilter.shouldScanMessage("Hey, reached home safely!"))
        assertFalse(LocalPreFilter.shouldScanMessage("Ok see you at 5"))
    }

    @Test
    fun kycAndCollectScamsTriggerScan() {
        assertTrue(
            LocalPreFilter.shouldScanMessage(
                "Your UPI account will be blocked. Update KYC immediately at http://bit.ly/kyc"
            )
        )
        assertTrue(
            LocalPreFilter.shouldScanMessage(
                "तुमचे खाते बंद होणार आहे. लगेच KYC अपडेट करा."
            )
        )
    }

    @Test
    fun masksOtpPhoneUpiWhilePreservingContext() {
        val raw = "Your OTP is 482910. Call +91 9876543210 or pay scammer@okaxis Rs. 500."
        val masked = LocalPreFilter.maskSensitiveData(raw)
        assertFalse(masked.contains("482910"))
        assertFalse(masked.contains("9876543210"))
        assertFalse(masked.contains("scammer@okaxis"))
        assertTrue(masked.contains("Rs. 500"))
    }
}
