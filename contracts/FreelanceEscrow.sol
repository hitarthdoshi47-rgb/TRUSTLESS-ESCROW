// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FreelanceEscrow {
    enum JobStatus {
        Created,
        WorkSubmitted,
        Completed,
        Refunded
    }

    struct Job {
        uint256 id;
        address payable client;
        address payable freelancer;
        string title;
        string description;
        uint256 amount;
        JobStatus status;
        string submissionWork;
        uint256 createdAt;
    }

    uint256 public jobCounter;
    mapping(uint256 => Job) public jobs;

    event JobCreated(
        uint256 indexed jobId,
        address indexed client,
        address indexed freelancer,
        uint256 amount,
        string title
    );
    event WorkSubmitted(uint256 indexed jobId, string submissionWork);
    event PaymentReleased(
        uint256 indexed jobId,
        address indexed freelancer,
        uint256 amount
    );
    event JobRefunded(
        uint256 indexed jobId,
        address indexed client,
        uint256 amount
    );

    modifier onlyClient(uint256 _jobId) {
        require(msg.sender == jobs[_jobId].client, "Only client can call this");
        _;
    }

    modifier onlyFreelancer(uint256 _jobId) {
        require(
            msg.sender == jobs[_jobId].freelancer,
            "Only freelancer can call this"
        );
        _;
    }

    function createJob(
        address payable _freelancer,
        string memory _title,
        string memory _description
    ) external payable returns (uint256) {
        require(msg.value > 0, "Deposit must be greater than 0");
        require(
            _freelancer != address(0) && _freelancer != msg.sender,
            "Invalid freelancer address"
        );

        jobCounter++;
        jobs[jobCounter] = Job(
            jobCounter,
            payable(msg.sender),
            _freelancer,
            _title,
            _description,
            msg.value,
            JobStatus.Created,
            "",
            block.timestamp
        );

        emit JobCreated(
            jobCounter,
            msg.sender,
            _freelancer,
            msg.value,
            _title
        );
        return jobCounter;
    }

    function submitWork(
        uint256 _jobId,
        string memory _submissionWork
    ) external onlyFreelancer(_jobId) {
        require(jobs[_jobId].status == JobStatus.Created, "Invalid status");

        jobs[_jobId].submissionWork = _submissionWork;
        jobs[_jobId].status = JobStatus.WorkSubmitted;

        emit WorkSubmitted(_jobId, _submissionWork);
    }

    function releasePayment(uint256 _jobId) external onlyClient(_jobId) {
        require(
            jobs[_jobId].status == JobStatus.WorkSubmitted ||
                jobs[_jobId].status == JobStatus.Created,
            "Cannot release"
        );

        uint256 amt = jobs[_jobId].amount;
        jobs[_jobId].status = JobStatus.Completed;

        (bool success, ) = jobs[_jobId].freelancer.call{value: amt}("");
        require(success, "Transfer failed");

        emit PaymentReleased(_jobId, jobs[_jobId].freelancer, amt);
    }

    function refundClient(uint256 _jobId) external {
        Job storage job = jobs[_jobId];
        require(
            job.status == JobStatus.Created ||
                job.status == JobStatus.WorkSubmitted,
            "Cannot refund"
        );

        if (msg.sender == job.client) {
            require(
                job.status == JobStatus.Created,
                "Work already submitted"
            );
        } else {
            require(msg.sender == job.freelancer, "Unauthorized");
        }

        uint256 amt = job.amount;
        job.status = JobStatus.Refunded;

        (bool success, ) = job.client.call{value: amt}("");
        require(success, "Refund failed");

        emit JobRefunded(_jobId, job.client, amt);
    }

    function getAllJobs() external view returns (Job[] memory) {
        Job[] memory allJobs = new Job[](jobCounter);
        for (uint256 i = 1; i <= jobCounter; i++) {
            allJobs[i - 1] = jobs[i];
        }
        return allJobs;
    }
}
