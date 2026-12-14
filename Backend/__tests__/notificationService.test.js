const mockSendEmail = jest.fn();

jest.mock('../src/config/database.Config', () => ({
    prisma: {
        notificationLog: {
            create: jest.fn(),
            update: jest.fn(),
        },
    },
}));

jest.mock('../src/config/logger', () => ({
    info: jest.fn(),
}));

jest.mock('resend', () => ({
    Resend: jest.fn(() => ({
        emails: { send: mockSendEmail },
    })),
}));

const { prisma } = require('../src/config/database.Config');
const logger = require('../src/config/logger');
const { sendSubmissionNotification } = require('../src/services/NotificationServices/notification.Services');

describe('sendSubmissionNotification', () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalStubEmail = process.env.STUB_EMAIL;

    beforeEach(() => {
        process.env.NODE_ENV = 'development';
        process.env.STUB_EMAIL = 'true';
        jest.clearAllMocks();
    });

    afterAll(() => {
        if (originalNodeEnv === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = originalNodeEnv;
        }

        if (originalStubEmail === undefined) {
            delete process.env.STUB_EMAIL;
        } else {
            process.env.STUB_EMAIL = originalStubEmail;
        }
    });

    it('does not send or log an email when email stubbing is enabled', async () => {
        await sendSubmissionNotification({
            submission: { id: 'submission-1', data: { your_name: 'Load Test' } },
            form: { name: 'Load Test', notification_email: 'test@example.com' },
        });

        expect(mockSendEmail).not.toHaveBeenCalled();
        expect(prisma.notificationLog.create).not.toHaveBeenCalled();
        expect(logger.info).toHaveBeenCalledWith(
            { submissionId: 'submission-1' },
            'Submission email stubbed'
        );
    });
});
