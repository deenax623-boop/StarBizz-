

    // =================================
    // 1. GENERAL NOTIFICATION SYSTEM
    // =================================

    function notify(message, type = "success") {
        let notification = document.getElementById("notification");

        if (!notification) {
            notification = document.createElement("div");
            notification.id = "notification";
            document.body.appendChild(notification);
        }

        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.style.display = "block";

        setTimeout(() => {
            notification.style.display = "none";
        }, 4000);
    }


    // =================================
    // 2. SIGN UP FUNCTIONALITY
    // =================================

    const signupForm = document.getElementById("signupForm");

    if (signupForm) {
        signupForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const formData = new FormData(signupForm);
            const user = Object.fromEntries(formData.entries());

            if (user.password.length < 8) {
                notify("Password must contain at least 8 characters.", "error");
                return;
            }

            try {
                const response = await fetch("/api/auth/signup", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(user)
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Registration failed.");
                }

                notify("Account created successfully!");

                signupForm.reset();

                // Go to signin page
                setTimeout(() => {
                    window.location.href = "signin.html";
                }, 1500);

            } catch (error) {
                notify(error.message, "error");
            }
        });
    }


    // =================================
    // 3. SIGN IN FUNCTIONALITY
    // =================================

    const signinForm = document.getElementById("signinForm");

    if (signinForm) {
        signinForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const formData = new FormData(signinForm);
            const credentials = Object.fromEntries(formData.entries());

            try {
                const response = await fetch("/api/auth/signin", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(credentials)
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Invalid login details.");
                }

                notify("Login successful!");

                // Redirect according to account type
                const dashboards = {
                    customer: "customer-dashboard.html",
                    buyer: "buyer-dashboard.html",
                    employer: "employer-dashboard.html"
                };

                const destination = dashboards[result.user?.role];

                if (!destination) {
                    throw new Error("Your account role is not recognized.");
                }

                setTimeout(() => {
                    window.location.href = destination;
                }, 1000);

            } catch (error) {
                notify(error.message, "error");
            }
        });
    }


    // =================================
    // 4. INTERACTIVE PAGE NAVIGATION
    // =================================

    document.querySelectorAll("[data-go]").forEach(button => {
        button.addEventListener("click", () => {
            const destination = button.dataset.go;

            const page = document.getElementById(destination);

            if (page) {
                document.querySelectorAll("[data-page]").forEach(section => {
                    section.hidden = true;
                });

                page.hidden = false;
            } else {
                window.location.href = destination;
            }
        });
    });


    // =================================
    // 5. PRODUCT SUBMISSION
    // =================================

    const productForm = document.getElementById("productForm");

    if (productForm) {
        productForm.addEventListener("submit", async event => {
            event.preventDefault();

            const formData = new FormData(productForm);

            try {
                const response = await fetch("/api/products", {
                    method: "POST",
                    credentials: "include",
                    body: formData
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Product submission failed.");
                }

                notify("Product successfully submitted!");
                productForm.reset();

            } catch (error) {
                notify(error.message, "error");
            }
        });
    }


    // =================================
    // 6. EMPLOYER JOB POSTING
    // =================================

    const jobForm = document.getElementById("jobForm");

    if (jobForm) {
        jobForm.addEventListener("submit", async event => {
            event.preventDefault();

            const jobData = Object.fromEntries(
                new FormData(jobForm).entries()
            );

            try {
                const response = await fetch("/api/jobs", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(jobData)
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Job posting failed.");
                }

                notify("Your job has been posted!");
                jobForm.reset();

            } catch (error) {
                notify(error.message, "error");
            }
        });
    }


    // =================================
    // 7. LOGOUT FUNCTIONALITY
    // =================================

    document.querySelectorAll(".logoutBtn").forEach(button => {
        button.addEventListener("click", async () => {
            try {
                const response = await fetch("/api/auth/logout", {
                    method: "POST",
                    credentials: "include"
                });

                if (!response.ok) {
                    throw new Error("Logout failed.");
                }

                window.location.href = "signin.html";

            } catch (error) {
                notify(error.message, "error");
            }
        });
    });


    // =================================
    // 8. SEARCH PRODUCTS AND SERVICES
    // =================================

    const searchInput = document.getElementById("searchInput");

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            const searchTerm = searchInput.value.toLowerCase();

            document.querySelectorAll(".product-card, .service-card")
                .forEach(card => {
                    const content = card.textContent.toLowerCase();

                    card.hidden = !content.includes(searchTerm);
                });
        });
    }

});
