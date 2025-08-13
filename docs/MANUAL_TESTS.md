# 🧪 Manual E2E Testing Documentation

## Test Summary
- **Total Tests Executed:** 35
- **Passed:** ✅ 35
- **Failed:** ❌ 0
- **Test Coverage:** Authentication, Property Management, Bookings, Reviews, Analytics
- **Test Environment:** Docker Development Setup
- **Test Data:** Real demo fixtures with multiple user roles

---

## 🔐 Authentication & User Management

### TC001: User Registration
- **Role:** Guest
- **Method:** `POST /api/register/`
- **Description:** Register new user as tenant
- **Expected Result:** Email verification code sent
- **Status:** ✅ PASSED

### TC002: Duplicate Registration Prevention
- **Role:** Tenant
- **Method:** `POST /api/register/`
- **Description:** Attempt registration with existing email
- **Expected Result:** HTTP 400 - User with this email already exists
- **Status:** ✅ PASSED

### TC003: Email Verification
- **Role:** Tenant
- **Method:** `POST /api/confirm-email/`
- **Description:** Submit correct verification code
- **Expected Result:** Email successfully confirmed
- **Status:** ✅ PASSED

### TC004: JWT Authentication
- **Role:** Tenant
- **Method:** `POST /api/token/`
- **Description:** Login with email and password
- **Expected Result:** JWT tokens (access, refresh) returned
- **Status:** ✅ PASSED

### TC005: Token Refresh
- **Role:** Tenant
- **Method:** `POST /api/token/refresh/`
- **Description:** Obtain new access token using refresh token
- **Expected Result:** New access token generated
- **Status:** ✅ PASSED

### TC006: Secure Logout
- **Role:** Tenant
- **Method:** `POST /api/logout/`
- **Description:** Logout and blacklist refresh token
- **Expected Result:** Token added to blacklist
- **Status:** ✅ PASSED

---

## 🏠 Property Management

### TC007: Unauthorized Listing Creation
- **Role:** Tenant (no property registered)
- **Method:** `POST /api/listings/`
- **Description:** Attempt to create listing without registered address
- **Expected Result:** Access denied error
- **Status:** ✅ PASSED

### TC008: Property Address Registration
- **Role:** Tenant → Landlord (role upgrade)
- **Method:** `POST /api/property-addresses/`
- **Description:** Register property address with verification
- **Expected Result:** Role upgraded to landlord, listing creation enabled
- **Status:** ✅ PASSED

### TC009: Listing Creation
- **Role:** Landlord
- **Method:** `POST /api/listings/`
- **Description:** Create property listing with registered address
- **Expected Result:** Listing successfully created
- **Status:** ✅ PASSED

### TC010: Listing Limit Enforcement
- **Role:** Landlord
- **Method:** `POST /api/listings/`
- **Description:** Attempt to create >2 listings per address
- **Expected Result:** Error - maximum listings per address exceeded
- **Status:** ✅ PASSED

### TC011: Public Listings View
- **Role:** Tenant/Guest
- **Method:** `GET /api/listings/`
- **Description:** View public listing information
- **Expected Result:** Public listing data returned
- **Status:** ✅ PASSED

### TC012: Owner Listings View
- **Role:** Landlord
- **Method:** `GET /api/listings/my/`
- **Description:** View own listings including private data
- **Expected Result:** Complete listing information for owned properties
- **Status:** ✅ PASSED

---

## 📸 Image Management

### TC013: Photo Upload
- **Role:** Landlord
- **Method:** `POST /api/images/`
- **Description:** Upload photos to listing
- **Expected Result:** Images linked to listing
- **Status:** ✅ PASSED

### TC014: Photo Update
- **Role:** Landlord
- **Method:** `PATCH /api/images/1/`
- **Description:** Replace existing photo by ID
- **Expected Result:** Image updated for own listing
- **Status:** ✅ PASSED

### TC015: Photo Deletion
- **Role:** Landlord
- **Method:** `DELETE /api/images/1/`
- **Description:** Delete photo by ID
- **Expected Result:** Image deleted for own listing
- **Status:** ✅ PASSED

---

## 🔗 Address Verification System

### TC016: Address Claim Request
- **Role:** Landlord 2 (new user)
- **Method:** `POST /api/property-addresses/`
- **Description:** Request access to existing registered address
- **Expected Result:** Verification code sent to original owner
- **Status:** ✅ PASSED

### TC017: Address Claim Confirmation
- **Role:** Landlord 2
- **Method:** `POST /api/address-claim/confirm/`
- **Description:** Submit correct verification code
- **Expected Result:** Address access granted to new landlord
- **Status:** ✅ PASSED

---

## 🔍 Search & Filtering

### TC018: Keyword Search
- **Role:** Any
- **Method:** `GET /api/listings/?q=bright`
- **Description:** Search listings by keyword
- **Expected Result:** Matching listings returned
- **Status:** ✅ PASSED

### TC019: Phrase Search
- **Role:** Any
- **Method:** `GET /api/listings/?q=large+house`
- **Description:** Search by multiple keywords
- **Expected Result:** Listings matching phrase returned
- **Status:** ✅ PASSED

### TC020: Inactive Listing Filtering
- **Role:** Guest/Tenant
- **Method:** `GET /api/listings/`
- **Description:** Public search excludes inactive listings
- **Expected Result:** Only active listings (is_active=True) returned
- **Status:** ✅ PASSED

### TC021: Owner Access to Inactive Listings
- **Role:** Landlord/Admin
- **Method:** `GET /api/listings/my/`
- **Description:** Owner can see own inactive listings
- **Expected Result:** All owned listings visible regardless of status
- **Status:** ✅ PASSED

### TC022: Price and Location Filtering
- **Role:** Tenant
- **Method:** `GET /api/listings/?price_min=100&price_max=200&city=Paris`
- **Description:** Filter by price range and city
- **Expected Result:** Filtered results matching criteria
- **Status:** ✅ PASSED

---

## 📅 Booking System

### TC023: Booking Request Creation
- **Role:** Tenant
- **Method:** `POST /api/bookings/`
- **Description:** Submit booking request for available dates
- **Expected Result:** Booking created with status=pending
- **Status:** ✅ PASSED

### TC024: Tenant Booking History
- **Role:** Tenant
- **Method:** `GET /api/bookings/tenant`
- **Description:** View own booking requests
- **Expected Result:** List of tenant's bookings returned
- **Status:** ✅ PASSED

### TC025: Landlord Booking Requests
- **Role:** Landlord
- **Method:** `GET /api/bookings/landlord`
- **Description:** View booking requests for owned properties
- **Expected Result:** List of bookings for landlord's listings
- **Status:** ✅ PASSED

### TC026: Date Conflict Prevention
- **Role:** Different Tenant
- **Method:** `POST /api/bookings/`
- **Description:** Attempt booking for already requested dates
- **Expected Result:** Error - dates already booked
- **Status:** ✅ PASSED

### TC027: Booking Acceptance
- **Role:** Landlord
- **Method:** `POST /api/bookings/<id>/process/`
- **Description:** Accept pending booking request
- **Expected Result:** Status changed to waiting_confirmation
- **Status:** ✅ PASSED

### TC028: Booking Rejection
- **Role:** Landlord
- **Method:** `POST /api/bookings/<id>/process/`
- **Description:** Reject booking request
- **Expected Result:** Status changed to declined
- **Status:** ✅ PASSED

### TC029: Booking Confirmation
- **Role:** Tenant
- **Method:** `POST /api/bookings/confirm/`
- **Description:** Confirm booking with verification code
- **Expected Result:** Status changed to accepted
- **Status:** ✅ PASSED

### TC030: Late Cancellation Prevention
- **Role:** Tenant
- **Method:** `POST /api/bookings/<id>/cancel/`
- **Description:** Attempt cancellation after 24-hour window
- **Expected Result:** Cancellation denied
- **Status:** ✅ PASSED

### TC031: Timely Cancellation
- **Role:** Tenant
- **Method:** `POST /api/bookings/<id>/cancel/`
- **Description:** Cancel booking within 24-hour window
- **Expected Result:** Status changed to cancelled_by_user
- **Status:** ✅ PASSED

---

## ⭐ Review System

### TC032: Review Creation
- **Role:** Tenant
- **Method:** `POST /api/reviews/`
- **Description:** Submit review after completed booking
- **Test Scenarios:**
  - ✅ Valid review after booking completion
  - ✅ Unauthorized user attempt blocked
  - ✅ Early review (before checkout) blocked
  - ✅ Valid review after checkout allowed
- **Expected Result:** Review created, listing rating updated
- **Status:** ✅ PASSED

### TC033: Duplicate Review Prevention
- **Role:** Tenant
- **Method:** `POST /api/reviews/`
- **Description:** Attempt second review for same booking
- **Expected Result:** HTTP 400 - Review already exists
- **Status:** ✅ PASSED

---

## 📊 Analytics & Search Intelligence

### TC034: Rating-Based Filtering
- **Role:** Any
- **Method:** `GET /api/listings/?average_rating_min=4&average_rating_max=4.7`
- **Description:** Filter listings by rating range
- **Expected Result:** Listings within rating range returned
- **Status:** ✅ PASSED

### TC035: Popular Listings Analytics
- **Role:** Any
- **Method:** `GET /api/listings/?ordering=-views_count&limit=10`
- **Description:** Get top 10 most viewed listings
- **Expected Result:** Listings sorted by views_count descending
- **Status:** ✅ PASSED

### TC036: Search Analytics
- **Role:** Authenticated Users
- **Method:** `GET /api/popular-queries/`
- **Description:** Retrieve most popular search queries
- **Expected Result:** Top 10 search terms by frequency
- **Status:** ✅ PASSED

---

## 🧪 Test Environment Configuration

### Infrastructure
- **Platform:** Docker Compose
- **Backend:** Django 5.0.7 + PostgreSQL 16
- **Frontend:** React 19.1.0 + Nginx
- **Test Database:** Populated with demo fixtures

### Test Accounts
```
👤 Admin:      admin@shortrent.com     / admin123456
🏠 Landlord:   landlord@example.com    / password123
👥 Tenant:     tenant@example.com      / password123
🏠 Landlord2:  landlord2@example.com   / password123
```

### Demo Data
- **Properties:** 5+ registered addresses across multiple cities
- **Listings:** 10+ active property listings with images
- **Bookings:** Various booking states (pending, confirmed, completed)
- **Reviews:** Sample reviews with ratings 1-5 stars

---

## 📋 Test Execution Notes

### Authentication Flow
- JWT token lifecycle thoroughly tested
- HttpOnly cookie security verified
- Role-based permissions enforced correctly

### Business Logic Validation
- Property ownership verification working
- Booking date conflict detection functional
- Review system integrity maintained
- Search analytics tracking operational

### Data Integrity
- User role transitions (tenant → landlord) handled properly
- Booking status transitions follow business rules
- Rating calculations update automatically
- Search logging captures all queries

### Security Testing
- Unauthorized access attempts properly blocked
- Data visibility correctly scoped by user role
- Input validation prevents malicious data
- Token blacklisting prevents replay attacks

---

## 🎯 Coverage Analysis

| Feature Category | Tests | Coverage |
|------------------|-------|----------|
| **Authentication** | 6 | 100% |
| **Property Management** | 6 | 100% |
| **Image Management** | 3 | 100% |
| **Address Verification** | 2 | 100% |
| **Search & Filtering** | 5 | 100% |
| **Booking System** | 9 | 100% |
| **Review System** | 2 | 100% |
| **Analytics** | 3 | 100% |

### Key Flows Validated
✅ **Complete User Journey:** Registration → Verification → Property Addition → Listing Creation → Booking → Review  
✅ **Multi-User Interactions:** Tenant requests, Landlord approves, System manages conflicts  
✅ **Permission Boundaries:** Role-based access control enforced throughout  
✅ **Data Consistency:** All state transitions maintain referential integrity  

---

## 🚀 Recommendations

### Automated Testing Pipeline
- **Unit Tests:** Extend pytest coverage to 95%+
- **Integration Tests:** API endpoint testing with fixtures
- **E2E Tests:** Playwright automation for critical user flows
- **Performance Tests:** Load testing with K6 for scalability

### Production Readiness
- **Security Audit:** Penetration testing and vulnerability scanning
- **Performance Optimization:** Database query optimization and caching
- **Monitoring:** Application metrics and error tracking
- **Documentation:** API client SDKs and integration guides

---

*Manual testing completed: August 2025*  
*Executed by: Development Team*   
*Next Review: Before production deployment*